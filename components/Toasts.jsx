import { useCallback, useEffect, useState } from "react";
import { registerToast } from "../toast";

export function ToastHost() {
  const [items, setItems] = useState([]);
  const push = useCallback((msg, type) => {
    const id = Math.random();
    setItems((t) => [...t, { id, msg, type }]);
    setTimeout(() => setItems((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  useEffect(() => { registerToast(push); }, [push]);
  return <div className="toasts">{items.map((t) => <div key={t.id} className={"toast " + t.type}>{t.msg}</div>)}</div>;
}
