"use strict";
/*---------------------------------------------------------
 * Copyright (C) Theia Contributors. All rights reserved.
 *--------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolve = void 0;
async function resolve(options) {
    // Determine platform (currently only web is supported)
    const platform = 'web';
    // Determine Theia instance type
    let theiaInstance;
    if (options.theiaDevPath) {
        theiaInstance = {
            type: 'sources',
            location: options.theiaDevPath
        };
    }
    else if (options.theiaImage) {
        theiaInstance = {
            type: 'docker',
            location: options.theiaImage
        };
    }
    else {
        theiaInstance = {
            type: 'download',
            location: `${options.quality || 'insiders'}${options.commit ? '@' + options.commit : ''}`
        };
    }
    return {
        platform,
        testScript: options.extensionTestsPath,
        extensionPath: options.extensionDevelopmentPath,
        theiaInstance,
        outputDir: options.outputDir || './test-results',
        coverage: options.coverage || false,
        timeout: options.timeout || 60000,
        reporter: options.reporter || 'spec',
        workspaceFolder: options.workspaceFolder,
        verbose: options.verbose || false
    };
}
exports.resolve = resolve;
//# sourceMappingURL=resolver.cjs.map