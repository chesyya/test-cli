"use strict";
/*---------------------------------------------------------
 * Copyright (C) Theia Contributors. All rights reserved.
 *--------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runTests = void 0;
const test_web_1 = require("@theia/test-web");
const resolver_cjs_1 = require("./cli/resolver.cjs");
const docker_manager_js_1 = require("./docker-manager.js");
const path = __importStar(require("path"));
/**
 * Run Theia plugin tests.
 *
 * @param options Test configuration options
 * @returns Promise that resolves when tests complete successfully
 */
async function runTests(options) {
    // Validate required parameters
    if (!options.extensionTestsPath) {
        throw new Error('extensionTestsPath is required');
    }
    const config = await (0, resolver_cjs_1.resolve)(options);
    let containerId;
    if (config.platform === 'web') {
        // Handle Docker-based Theia testing if theiaImage is specified
        if (options.theiaImage) {
            // Check Docker availability
            if (!(await (0, docker_manager_js_1.checkDockerAvailability)())) {
                throw new Error('Docker is not available or not running. Please ensure Docker is installed and running.');
            }
            // Check and pull the Theia image
            await (0, docker_manager_js_1.checkAndPullImage)(options.theiaImage);
            // Start Theia container with plugins mounted
            const pluginsPath = options.extensionDevelopmentPath || path.resolve(process.cwd(), 'plugins');
            containerId = await (0, docker_manager_js_1.startTheiaContainer)(options.theiaImage, pluginsPath);
            console.log(`Theia container started, waiting for startup...`);
            // Wait a bit more for Theia to fully start
            await new Promise(resolve => setTimeout(resolve, 5000));
        }
        try {
            // Resolve test file path
            const testFilePath = path.resolve(options.extensionTestsPath);
            return await (0, test_web_1.runTests)({
                browserType: options.browserType || 'chromium',
                extensionDevelopmentPath: options.extensionDevelopmentPath,
                extensionTestsPath: testFilePath,
                quality: options.quality,
                commit: options.commit,
                theiaDevPath: options.theiaDevPath,
                theiaImage: options.theiaImage,
                headless: options.headless ?? true,
                browserOptions: options.browserOptions,
                folderPath: options.workspaceFolder,
                verbose: options.verbose,
                port: 3000, // Use port 3000 to connect to Docker container
            });
        }
        catch (error) {
            console.error('E2E tests failed:', error);
            throw error;
        }
        finally {
            // Clean up Docker container if we started one
            if (containerId) {
                await (0, docker_manager_js_1.stopTheiaContainer)(containerId);
            }
        }
    }
    else {
        throw new Error('Desktop platform testing not yet implemented');
    }
}
exports.runTests = runTests;
__exportStar(require("./runner.cjs"), exports);
__exportStar(require("./cli/index.mts"), exports);
//# sourceMappingURL=index.cjs.map