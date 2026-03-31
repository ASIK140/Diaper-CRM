// src/lib/messaging.ts
// Utility module for handling external messaging integrations (WhatsApp/SMS)

export type MessageType = 'SMS' | 'WHATSAPP' | 'EMAIL';

export interface MessagePayload {
    mobile: string;
    template: string;
    data: Record<string, string | number>;
}

/**
 * MOCK: Simulates sending an SMS via an external gateway (like Twilio or AWS SNS).
 */
export async function sendSMS(payload: MessagePayload): Promise<boolean> {
    try {
        const messageBody = replaceTemplateVars(payload.template, payload.data);
        console.log(`\n\x1b[36m[SYS:SMS]\x1b[0m \x1b[32mSending to ${payload.mobile}\x1b[0m`);
        console.log(`\x1b[90mPayload: "${messageBody}"\x1b[0m\n`);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // In a real application, you'd use fetch() to hit your SMS provider API here.
        return true;
    } catch (error) {
        console.error('[SYS:SMS] Error sending message:', error);
        return false;
    }
}

/**
 * MOCK: Simulates sending a WhatsApp message via an external API (like Meta Business API or Twilio).
 */
export async function sendWhatsApp(payload: MessagePayload): Promise<boolean> {
    try {
        const messageBody = replaceTemplateVars(payload.template, payload.data);
        console.log(`\n\x1b[32m[SYS:WHATSAPP]\x1b[0m \x1b[32mSending to ${payload.mobile}\x1b[0m`);
        console.log(`\x1b[90mPayload: "${messageBody}"\x1b[0m\n`);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 600));

        // In a real application, you'd use fetch() to hit WhatsApp/Meta API here.
        return true;
    } catch (error) {
        console.error('[SYS:WHATSAPP] Error sending message:', error);
        return false;
    }
}

/**
 * MOCK: Simulates sending an Email via an external API (like SendGrid or AWS SES).
 */
export async function sendEmail(payload: MessagePayload): Promise<boolean> {
    try {
        const messageBody = replaceTemplateVars(payload.template, payload.data);
        console.log(`\n\x1b[33m[SYS:EMAIL]\x1b[0m \x1b[32mSending to ${payload.mobile}\x1b[0m`);
        console.log(`\x1b[90mPayload: "${messageBody}"\x1b[0m\n`);

        await new Promise(resolve => setTimeout(resolve, 400));
        return true;
    } catch (error) {
        console.error('[SYS:EMAIL] Error sending message:', error);
        return false;
    }
}

/**
 * Universal dispatcher that decides which channel to use.
 */
export async function dispatchMessage(type: MessageType, payload: MessagePayload): Promise<boolean> {
    if (type === 'WHATSAPP') {
        return sendWhatsApp(payload);
    } else if (type === 'EMAIL') {
        return sendEmail(payload);
    } else {
        return sendSMS(payload);
    }
}

/**
 * Helper: Replaces variables like {{name}} in the template string with actual data.
 */
function replaceTemplateVars(template: string, data: Record<string, string | number>): string {
    let result = template;
    for (const [key, value] of Object.entries(data)) {
        // Replace all instances of {{key}} with the value
        const regex = new RegExp(`{{${key}}}`, 'g');
        result = result.replace(regex, value.toString());
    }
    return result;
}
