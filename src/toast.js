let push = () => {};
export const registerToast = (fn) => { push = fn; };
export const toast = (msg, type = "ok") => push(msg, type);
