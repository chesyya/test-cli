import { TestOptions } from '../index.cjs';
export interface IConfig {
    platform: 'web' | 'desktop';
    testScript: string;
    extensionPath?: string;
    theiaInstance: {
        type: 'docker' | 'sources' | 'download';
        location: string;
    };
    outputDir: string;
    coverage: boolean;
    timeout: number;
    reporter: string;
    workspaceFolder?: string;
    verbose: boolean;
}
export declare function resolve(options: TestOptions): Promise<IConfig>;
//# sourceMappingURL=resolver.d.cts.map