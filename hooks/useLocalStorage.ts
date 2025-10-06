import { useState, useEffect } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
    const [state, setValue] = useState<T>(() => {
        try{
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : initialValue;
        }catch{
            return initialValue;
        }
    });

    useEffect(() => {
        try{
            localStorage.setItem(key, JSON.stringify(state));
        }catch{
            // Ignore errors
        }
    }, [state, key]);

    return [state, setValue] as const;
}