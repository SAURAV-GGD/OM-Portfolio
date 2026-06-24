import useMagnetic from '../hooks/useMagnetic'

// Anchor with a magnetic pull toward the cursor. Inline-block wrapper isn't
// needed because the transform is applied directly to the anchor.
export default function MagneticLink({ children, strength = 0.4, ...props }) {
  const ref = useMagnetic(strength)
  return (
    <a ref={ref} data-magnetic {...props} style={{ display: 'inline-flex', ...props.style }}>
      {children}
    </a>
  )
}
