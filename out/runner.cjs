"use strict";
/*---------------------------------------------------------
 * Copyright (C) Theia Contributors. All rights reserved.
 *--------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupTestEnvironment = exports.executeTests = void 0;
/**
 * Execute test runner with the provided configuration.
 */
async function executeTests(config) {
    if (config.platform === 'web') {
        return executeWebTests(config);
    }
    else {
        throw new Error('Desktop platform testing not yet implemented');
    }
}
exports.executeTests = executeTests;
async function executeWebTests(config) {
    const { runTests } = await import('@theia/test-web');
    const options = {
        browserType: 'chromium',
        extensionDevelopmentPath: config.extensionPath,
        extensionTestsPath: config.testScript,
        quality: config.theiaInstance.type === 'download' ?
            (config.theiaInstance.location.startsWith('stable') ? 'stable' : 'insiders') :
            undefined,
        theiaDevPath: config.theiaInstance.type === 'sources' ? config.theiaInstance.location : undefined,
        theiaImage: config.theiaInstance.type === 'docker' ? config.theiaInstance.location : undefined,
        headless: true,
        folderPath: config.workspaceFolder,
        verbose: config.verbose,
    };
    return runTests(options);
}
/**
 * Setup test environment and prepare for test execution.
 */
async function setupTestEnvironment(config) {
    // Create output directory if it doesn't exist
    const fs = await import('fs');
    await fs.promises.mkdir(config.outputDir, { recursive: true });
    // Setup coverage if enabled
    if (config.coverage) {
        console.log('Setting up code coverage...');
        // TODO: Implement coverage setup
    }
    if (config.verbose) {
        console.log('Test environment setup complete');
        console.log(`Output directory: ${config.outputDir}`);
        console.log(`Platform: ${config.platform}`);
        console.log(`Theia instance: ${config.theiaInstance.type} - ${config.theiaInstance.location}`);
    }
}
exports.setupTestEnvironment = setupTestEnvironment;
//# sourceMappingURL=runner.cjs.map