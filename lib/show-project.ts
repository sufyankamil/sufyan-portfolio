const EVENT = "portfolio:show-project";

/** Ask the Projects section to scroll to a project card and highlight it. */
export function showProject(id: number) {
  window.dispatchEvent(new CustomEvent<number>(EVENT, { detail: id }));
}

export function onShowProject(handler: (id: number) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<number>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}

export const projectCardId = (id: number) => `project-${id}`;
