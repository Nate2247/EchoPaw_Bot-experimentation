import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { Collection } from 'discord.js';

/**
 * Load all commands into client.commands and return an array for deployment
 * Supports TopLevel, Aggregate and Server folders
 */
export async function loadCommands(baseDir, client) {
    if (!client.commands || !(client.commands instanceof Collection)) {
        client.commands = new Collection();
    } else {
        client.commands.clear();
    }

    const loadedCommandNames = new Set();
    const cmdsForDeploy = [];

    // ---- TOPLEVEL ----
    const topLevelDir = path.join(baseDir, 'TopLevel');
    if (fs.existsSync(topLevelDir)) {
        await loadFolderCommands(topLevelDir, client, loadedCommandNames, cmdsForDeploy, true);
    }

    // ---- AGGREGATE ----
    const aggregateDir = path.join(baseDir, 'Aggregate');
    if (fs.existsSync(aggregateDir)) {
        const aggregateFolders = fs.readdirSync(aggregateDir);
        for (const folder of aggregateFolders) {
            const folderPath = path.join(aggregateDir, folder);
            if (!fs.statSync(folderPath).isDirectory()) continue;

            const indexFile = path.join(folderPath, 'index.js');
            if (!fs.existsSync(indexFile)) continue;

            await loadCommandFile(indexFile, client, loadedCommandNames, cmdsForDeploy);
        }
    }

    // ---- SERVER ----
    const serverDir = path.join(baseDir, 'Server');
    if (fs.existsSync(serverDir)) {
        const serverFiles = fs.readdirSync(serverDir).filter(f => f.endsWith('.js'));
        for (const file of serverFiles) {
            const filePath = path.join(serverDir, file);
            await loadCommandFile(filePath, client, loadedCommandNames, cmdsForDeploy);
        }
    }

    return cmdsForDeploy;
}

/**
 * Load all .js files in a folder (for TopLevel commands)
 */
async function loadFolderCommands(dirPath, client, loadedNames, deployArray, logWarnings = false) {
    const folders = fs.readdirSync(dirPath);
    for (const folder of folders) {
        const folderPath = path.join(dirPath, folder);
        if (!fs.statSync(folderPath).isDirectory()) continue;

        const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'));
        for (const file of files) {
            const filePath = path.join(folderPath, file);
            await loadCommandFile(filePath, client, loadedNames, deployArray, logWarnings);
        }
    }
}

/**
 * Load a single command file and add it to the client and deploy array
 */
async function loadCommandFile(filePath, client, loadedNames, deployArray, logWarnings = true) {
    try {
        const mod = await import(pathToFileURL(filePath).href);

        if (!('data' in mod && 'execute' in mod)) {
            if (logWarnings) console.warn(`[WARNING] Command ${filePath} missing "data" or "execute".`);
            return;
        }

        const name = mod.data.name;
        if (loadedNames.has(name)) {
            console.warn(`[WARNING] Duplicate command name detected: ${name}. Skipping.`);
            return;
        }

        client.commands.set(name, mod);
        deployArray.push(mod.data.toJSON ? mod.data.toJSON() : mod.data);
        loadedNames.add(name);
    } catch (err) {
        console.error(`[ERROR] Failed to load command ${filePath}:`, err);
    }
}
