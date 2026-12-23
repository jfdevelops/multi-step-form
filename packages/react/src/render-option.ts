/**
 * A configuration's render callback, given as either `render` or `Render`. They behave the
 * same. React's lint rules only recognize a capitalized function as a component, so use
 * `Render` when the callback calls hooks.
 */
export type RenderOption<TRender> =
  | { render: TRender; Render?: undefined }
  | { Render: TRender; render?: undefined };

/** Reads the callback from a configuration that uses either name. */
export function getRender<TRender>(config: {
  render?: TRender;
  Render?: TRender;
}) {
  return (config.Render ?? config.render) as NonNullable<TRender>;
}
