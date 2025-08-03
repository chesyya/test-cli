import { IConfig } from './cli/resolver.cjs';
export { IConfig };
/**
 * Execute test runner with the provided configuration.
 */
export declare function executeTests(config: IConfig): Promise<void>;
/**
 * Setup test environment and prepare for test execution.
 */
export declare function setupTestEnvironment(config: IConfig): Promise<void>;
//# sourceMappingURL=runner.d.cts.map