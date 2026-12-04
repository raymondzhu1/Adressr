const USERNAME_CLAIM = "preferred_username";

function decodePayload(token: string): Record<string, unknown> | null {
    try {
        // console.log("Token to Decode: ", token);
        const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
    }
    catch {
        return null;
    }
}

export function readUsername(token: string): string | null {
    const payload = decodePayload(token);
    if(!payload) {
        return null;
    }
    // console.log("Payload: ", payload);
    const value = payload[USERNAME_CLAIM];
    // console.log(`Value: ${value}`);
    if(typeof value === "string" && value) {
        return value;
    }
    return null;
}