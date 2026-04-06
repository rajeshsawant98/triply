"""Wallet service — expense logging, budget tracking, LLM tool use."""
import json
import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.expense import Expense, TripBudget
from app.models.trip import Trip
from app.services.llm.base import LLMClient

BUDGET_ALLOCATION_PROMPT = """Given this trip's total budget and estimated costs, generate a budget allocation across these 6 categories.
Return ONLY valid JSON: {"food": number, "transport": number, "accommodation": number, "activities": number, "shopping": number, "buffer": number}
All values must sum to the total budget."""

WALLET_SYSTEM_PROMPT = """You are a travel budget advisor. The user is logging expenses and asking about their budget.
You have access to these tools: log_expense, get_budget_summary, benchmark_price, generate_replan.
Call the appropriate tool(s) based on the user's message. Always confirm what was logged and provide context."""


async def create_budget_for_trip(trip: Trip, llm: LLMClient, db: AsyncSession) -> TripBudget:
    total = float(trip.total_estimated_cost or 1000)
    raw = await llm.complete(
        BUDGET_ALLOCATION_PROMPT,
        f"Total budget: ${total}. Destination: {trip.destination}. Days: {trip.num_days}.",
    )

    try:
        allocations = json.loads(raw)
    except json.JSONDecodeError:
        # Fallback allocation
        allocations = {
            "food": total * 0.30,
            "transport": total * 0.15,
            "accommodation": total * 0.30,
            "activities": total * 0.15,
            "shopping": total * 0.05,
            "buffer": total * 0.05,
        }

    budget = TripBudget(
        trip_id=trip.id,
        total_budget=total,
        currency="USD",
        allocations=allocations,
        total_spent=0,
    )
    db.add(budget)
    await db.flush()
    return budget


async def get_budget_summary(trip_id: uuid.UUID, db: AsyncSession) -> dict | None:
    result = await db.execute(
        select(TripBudget).where(TripBudget.trip_id == trip_id)
    )
    budget = result.scalar_one_or_none()
    if budget is None:
        return None

    expenses_result = await db.execute(
        select(Expense).where(Expense.trip_id == trip_id)
    )
    expenses = list(expenses_result.scalars().all())

    category_spent: dict[str, float] = {}
    for expense in expenses:
        category_spent[expense.category] = (
            category_spent.get(expense.category, 0) + float(expense.amount)
        )

    allocations = budget.allocations or {}
    category_breakdown = [
        {
            "category": cat,
            "allocated": allocations.get(cat, 0),
            "spent": category_spent.get(cat, 0),
            "remaining": allocations.get(cat, 0) - category_spent.get(cat, 0),
        }
        for cat in ["food", "transport", "accommodation", "activities", "shopping", "buffer"]
    ]

    return {
        "totalBudget": float(budget.total_budget),
        "totalSpent": float(budget.total_spent),
        "remaining": float(budget.total_budget) - float(budget.total_spent),
        "currency": budget.currency,
        "categoryBreakdown": category_breakdown,
    }


async def log_expense(trip_id: uuid.UUID, payload: dict, db: AsyncSession) -> Expense:
    result = await db.execute(
        select(TripBudget).where(TripBudget.trip_id == trip_id)
    )
    budget = result.scalar_one_or_none()
    if budget is None:
        raise ValueError(f"No budget found for trip {trip_id}")

    expense = Expense(
        trip_id=trip_id,
        budget_id=budget.id,
        amount=payload["amount"],
        currency=payload.get("currency", "USD"),
        category=payload["category"],
        description=payload["description"],
        activity_id=payload.get("activityId"),
        planned_amount=payload.get("plannedAmount"),
        flagged=payload.get("flagged", False),
        flag_reason=payload.get("flagReason"),
    )
    db.add(expense)

    budget.total_spent = float(budget.total_spent) + float(payload["amount"])

    await db.commit()
    await db.refresh(expense)
    return expense


async def handle_wallet_chat(
    trip_id: uuid.UUID,
    body: dict,
    llm: LLMClient,
    db: AsyncSession,
) -> dict:
    """Handle free-form wallet chat — LLM decides which tools to call."""
    user_message: str = body.get("message", "")

    summary = await get_budget_summary(trip_id, db)

    context = f"Trip ID: {trip_id}\nCurrent budget summary: {json.dumps(summary)}\nUser message: {user_message}"

    response_text = await llm.complete(WALLET_SYSTEM_PROMPT, context)

    return {
        "turn": {
            "role": "assistant",
            "content": response_text,
            "timestamp": __import__("datetime").datetime.utcnow().isoformat(),
        },
        "updatedSummary": summary,
    }
