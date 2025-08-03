export interface DockerImageInfo {
    id: string;
    repository: string;
    tag: string;
}
export interface ContainerInfo {
    id: string;
    image: string;
    port: number;
}
/**
 * Check if Docker image exists locally and pull if needed
 */
export declare function checkAndPullImage(imageName: string): Promise<void>;
/**
 * Start Theia container with plugin path mounted
 */
export declare function startTheiaContainer(imageName: string, pluginsPath: string): Promise<string>;
/**
 * Stop and remove Theia container
 */
export declare function stopTheiaContainer(containerId: string): Promise<void>;
/**
 * List available Docker images that might be Theia images
 */
export declare function listTheiaImages(): Promise<DockerImageInfo[]>;
/**
 * Check if Docker is available and running
 */
export declare function checkDockerAvailability(): Promise<boolean>;
/**
 * Get container logs for debugging
 */
export declare function getContainerLogs(containerId: string): Promise<string>;
//# sourceMappingURL=docker-manager.d.ts.map