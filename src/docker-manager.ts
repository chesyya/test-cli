/*---------------------------------------------------------
 * Copyright (C) Theia Contributors. All rights reserved.
 *--------------------------------------------------------*/

import { execSync } from 'child_process';
import * as path from 'path';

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
export async function checkAndPullImage(imageName: string): Promise<void> {
    console.log(`Checking for Docker image: ${imageName}`);
    
    try {
        // Check if image exists locally
        const result = execSync(`docker images -q ${imageName}`, { encoding: 'utf8' }).trim();
        
        if (result) {
            console.log(`Image ${imageName} found locally`);
            return;
        }
    } catch (error) {
        console.log(`Error checking for local image: ${error}`);
    }
    
    // Image doesn't exist locally, try to pull it
    console.log(`Pulling Docker image: ${imageName}`);
    try {
        execSync(`docker pull ${imageName}`, { stdio: 'inherit' });
        console.log(`Successfully pulled image: ${imageName}`);
    } catch (error) {
        throw new Error(`Failed to pull Docker image ${imageName}: ${error}`);
    }
}

/**
 * Start Theia container with plugin path mounted
 */
export async function startTheiaContainer(imageName: string, pluginsPath: string): Promise<string> {
    console.log(`Starting Theia container from image: ${imageName}`);
    console.log(`Mounting plugins path: ${pluginsPath}`);
    
    const resolvedPluginsPath = path.resolve(pluginsPath);
    
    try {
        // Start container with port mapping and volume mount
        const containerId = execSync(
            `docker run -d -p 3000:3000 -v "${resolvedPluginsPath}:/home/project/plugins" ${imageName}`,
            { encoding: 'utf8' }
        ).trim();
        
        console.log(`Theia container started with ID: ${containerId}`);
        
        // Wait a bit for the container to start up
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Verify container is running
        try {
            const status = execSync(`docker ps -q -f id=${containerId}`, { encoding: 'utf8' }).trim();
            if (!status) {
                throw new Error('Container failed to start or exited immediately');
            }
        } catch (error) {
            throw new Error(`Container verification failed: ${error}`);
        }
        
        return containerId;
    } catch (error) {
        throw new Error(`Failed to start Theia container: ${error}`);
    }
}

/**
 * Stop and remove Theia container
 */
export async function stopTheiaContainer(containerId: string): Promise<void> {
    console.log(`Stopping Theia container: ${containerId}`);
    
    try {
        // Stop the container
        execSync(`docker stop ${containerId}`, { stdio: 'inherit' });
        console.log(`Container ${containerId} stopped`);
        
        // Remove the container
        execSync(`docker rm ${containerId}`, { stdio: 'inherit' });
        console.log(`Container ${containerId} removed`);
    } catch (error) {
        console.error(`Error stopping/removing container ${containerId}: ${error}`);
        // Don't throw here as we want cleanup to continue even if this fails
    }
}

/**
 * List available Docker images that might be Theia images
 */
export async function listTheiaImages(): Promise<DockerImageInfo[]> {
    try {
        const output = execSync('docker images --format "{{.ID}},{{.Repository}},{{.Tag}}"', { encoding: 'utf8' });
        
        return output
            .split('\n')
            .filter(line => line.trim())
            .map(line => {
                const [id, repository, tag] = line.split(',');
                return { id, repository, tag };
            })
            .filter(img => 
                img.repository.toLowerCase().includes('theia') || 
                img.repository.toLowerCase().includes('eclipse-theia')
            );
    } catch (error) {
        console.error(`Error listing Docker images: ${error}`);
        return [];
    }
}

/**
 * Check if Docker is available and running
 */
export async function checkDockerAvailability(): Promise<boolean> {
    try {
        execSync('docker --version', { stdio: 'pipe' });
        execSync('docker ps', { stdio: 'pipe' });
        return true;
    } catch (error) {
        console.error('Docker is not available or not running');
        return false;
    }
}

/**
 * Get container logs for debugging
 */
export async function getContainerLogs(containerId: string): Promise<string> {
    try {
        return execSync(`docker logs ${containerId}`, { encoding: 'utf8' });
    } catch (error) {
        return `Error getting logs for container ${containerId}: ${error}`;
    }
}