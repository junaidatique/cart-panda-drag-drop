import { useEffect, useRef } from "react";

export function useDevLogOnce(message: string) {
  const didLogRef = useRef(false);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    if (didLogRef.current) return;
    didLogRef.current = true;
    console.debug(message);
  }, [message]);
}
