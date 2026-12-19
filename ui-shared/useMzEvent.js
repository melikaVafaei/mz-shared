// useMzEvent — bus hook between base↔zone: latest event payload + emit to send
import React from "react";
import { bus } from "@mz/core";

/** @param {string} type */
export function useMzEvent(type) {
  const [payload, setPayload] = React.useState(() => bus.read(type));

  React.useEffect(() => {
    const off = bus.on(type, (data) => setPayload(data));
    return off;
  }, [type]);

  const emit = React.useCallback((data) => bus.emit(type, data), [type]);

  return { payload, emit };
}
