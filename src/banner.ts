/**
 * Computer Plugin Settings Banner
 * Beautiful ANSI art display for configuration on startup
 */

import type { IAgentRuntime } from '@elizaos/core';
import { logger } from '@elizaos/core';

const c = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    brightBlue: '\x1b[94m',
    brightCyan: '\x1b[96m',
    brightWhite: '\x1b[97m',
};

interface SettingDisplay {
    name: string;
    value: string | undefined | null;
    isSecret?: boolean;
    defaultValue?: string;
    required?: boolean;
}

function formatSettingValue(setting: SettingDisplay): string {
    const isSet = setting.value !== undefined && setting.value !== null && setting.value !== '';
    const isDefault = !isSet && setting.defaultValue !== undefined;
    
    let displayValue: string;
    let statusColor: string;
    let statusText: string;
    
    if (isSet) {
        if (setting.isSecret) {
            displayValue = '***configured***';
        } else {
            displayValue = String(setting.value).substring(0, 30);
            if (String(setting.value).length > 30) displayValue += '...';
        }
        statusColor = c.green;
        statusText = '(set)';
    } else if (isDefault) {
        displayValue = setting.defaultValue!.substring(0, 30);
        statusColor = c.dim;
        statusText = '(default)';
    } else {
        displayValue = 'not set';
        statusColor = setting.required ? c.red : c.dim;
        statusText = setting.required ? '(required!)' : '(optional)';
    }
    
    const nameCol = `${c.yellow}${setting.name.padEnd(28)}${c.reset}`;
    const valueCol = `${c.white}${displayValue.padEnd(26)}${c.reset}`;
    const statusCol = `${statusColor}${statusText}${c.reset}`;
    
    return `${c.dim}|${c.reset} ${nameCol}${c.dim}|${c.reset} ${valueCol}${statusCol}`;
}

export function printComputerBanner(runtime: IAgentRuntime): void {
    // Get settings - Computer plugin uses few explicit settings
    const screenshotDir = runtime.getSetting('COMPUTER_SCREENSHOT_DIR');
    const mouseSpeed = runtime.getSetting('COMPUTER_MOUSE_SPEED');
    const keyboardDelay = runtime.getSetting('COMPUTER_KEYBOARD_DELAY');

    const settings: SettingDisplay[] = [
        { name: 'COMPUTER_SCREENSHOT_DIR', value: screenshotDir as string, defaultValue: './screenshots' },
        { name: 'COMPUTER_MOUSE_SPEED', value: mouseSpeed as string, defaultValue: '1000' },
        { name: 'COMPUTER_KEYBOARD_DELAY', value: keyboardDelay as string, defaultValue: '50' },
    ];

    // Computer/Desktop-themed ASCII art with monitor/cursor motif
    const banner = `
${c.bright}${c.brightBlue}+------------------------------------------------------------------------------+${c.reset}
${c.bright}${c.brightBlue}|${c.reset}   ${c.brightCyan}  ______                          __           ${c.blue} ____  __            ${c.reset}  ${c.bright}${c.brightBlue}|${c.reset}
${c.bright}${c.brightBlue}|${c.reset}   ${c.brightCyan} / ____/___  ____ ___  ____  __  __/ /____  _____${c.blue}/ __ \\/ /_  ______ _ ${c.reset}  ${c.bright}${c.brightBlue}|${c.reset}
${c.bright}${c.brightBlue}|${c.reset}   ${c.brightCyan}/ /   / __ \\/ __ '__ \\/ __ \\/ / / / __/ _ \\/ ___${c.blue}/ /_/ / / / / / __ '/ ${c.reset}  ${c.bright}${c.brightBlue}|${c.reset}
${c.bright}${c.brightBlue}|${c.reset}   ${c.brightCyan}/ /___/ /_/ / / / / / / /_/ / /_/ / /_/  __/ /  ${c.blue}/ ____/ / /_/ / /_/ /  ${c.reset}  ${c.bright}${c.brightBlue}|${c.reset}
${c.bright}${c.brightBlue}|${c.reset}   ${c.brightCyan}\\____/\\____/_/ /_/ /_/ .___/\\__,_/\\__/\\___/_/   ${c.blue}/_/   /_/\\__,_/\\__, /   ${c.reset}  ${c.bright}${c.brightBlue}|${c.reset}
${c.bright}${c.brightBlue}|${c.reset}   ${c.brightCyan}                    /_/                        ${c.blue}              /____/    ${c.reset}  ${c.bright}${c.brightBlue}|${c.reset}
${c.bright}${c.brightBlue}+------------------------------------------------------------------------------+${c.reset}
${c.dim}|  Desktop automation: mouse, keyboard, screenshots & workflows                |${c.reset}
${c.bright}${c.brightBlue}+----------------------------+----------------------------+------------------+${c.reset}
${c.dim}| SETTING                    | VALUE                      | STATUS           |${c.reset}
${c.brightBlue}+----------------------------+----------------------------+------------------+${c.reset}
${settings.map(s => formatSettingValue(s)).join('\n')}
${c.brightBlue}+------------------------------------------------------------------------------+${c.reset}
${c.dim}| To configure: Add settings to your .env file or character settings          |${c.reset}
${c.dim}| Uses nut.js for native desktop control - may require display server         |${c.reset}
${c.brightBlue}+------------------------------------------------------------------------------+${c.reset}
`;

    logger.info(`\n${banner}\n`);
}

