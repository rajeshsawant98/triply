const { getDefaultConfig } = require("expo/metro-config")
const path = require("path")

const config = getDefaultConfig(__dirname)

// Resolve triply-shared from TypeScript source directly
config.resolver.extraNodeModules = {
  "triply-shared": path.resolve(__dirname, "../triply-shared"),
}

config.watchFolders = [path.resolve(__dirname, "../triply-shared")]

module.exports = config
