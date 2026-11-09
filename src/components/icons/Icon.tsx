import { iconPaths, type IconName } from './faPaths'

export type { IconName }

type IconProps = {
  name: IconName
  className?: string
}

export default function Icon({ name, className = '' }: IconProps) {
  const { path, viewBox } = iconPaths[name]

  return (
    <svg
      viewBox={viewBox}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={path} />
    </svg>
  )
}
