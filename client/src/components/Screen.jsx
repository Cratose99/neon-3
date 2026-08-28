export default function Screen({
  bg = "/backgrounds/sky.gif",
  dim = 0.62,
  rain = false,
  children,
  className = "",
}) {
  return (
    <div
      className={`screen ${className}`}
      style={{ backgroundImage: `url(${bg})` }}
    >
      <div className="screen-dim" style={{ opacity: dim }} />
      {rain ? <div className="screen-rain" /> : null}
      <div className="scanlines" />
      <div className="vignette" />
      <div className="screen-content">{children}</div>
    </div>
  );
}
