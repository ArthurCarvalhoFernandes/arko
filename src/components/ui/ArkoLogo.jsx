const ArkoLogo = ({
  size = 36,
  color = '#d0ff41',
  bgColor = 'transparent',
  withText = false,
  textColor = '#ffffff',
  letterSpacing = 6,
}) => {
  // viewBox é 36x42 — mantemos a proporção real do SVG
  const w = size
  const h = Math.round(size * (42 / 36))

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.4, flexShrink: 0 }}>
      <svg
        width={w}
        height={h}
        viewBox="0 0 36 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block', flexShrink: 0 }}
        preserveAspectRatio="xMidYMid meet"
      >
        {bgColor !== 'transparent' && (
          <rect width="36" height="42" fill={bgColor} />
        )}
        <path
          d="M18 2 L34 38 L24 38 L18 22 L12 38 L2 38 Z"
          fill={color}
        />
        <rect
          x="10" y="26"
          width="16" height="3.5"
          fill={bgColor !== 'transparent' ? bgColor : '#0a0a12'}
        />
      </svg>

      {withText && (
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontWeight: 700,
            fontSize: size * 0.72,
            letterSpacing: letterSpacing,
            color: textColor,
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          ARKO
        </span>
      )}
    </div>
  )
}

export default ArkoLogo
