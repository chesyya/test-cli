import { TestOptions } from '../index.cjs';
export interface CliOptions extends TestOptions {
    testScript?: string;
    watch?: boolean;
}
export declare function runCommand(argv: CliOptions): Promise<void>;
//# sourceMappingURL=args.d.mts.map