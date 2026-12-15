/** Tiny local SVGs keep the client bundle free of private UI-package dependencies. */
import * as React from 'react'

interface IconProps { size?: number; className?: string }

export function SparkleIcon({ size = 15, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="M8.45 1.25c.28 2.62 1.78 4.13 4.4 4.42-2.62.28-4.12 1.78-4.4 4.4-.29-2.62-1.79-4.12-4.41-4.4 2.62-.29 4.12-1.8 4.41-4.42Z" fill="currentColor" />
      <path d="M11.9 9.05c.14 1.3.88 2.04 2.18 2.19-1.3.14-2.04.88-2.18 2.18-.15-1.3-.89-2.04-2.19-2.18 1.3-.15 2.04-.89 2.19-2.19Z" fill="currentColor" opacity=".72" />
      <path d="M4.5 10.65c.11.98.64 1.5 1.62 1.61-.98.11-1.51.64-1.62 1.62-.11-.98-.64-1.51-1.62-1.62.98-.11 1.51-.63 1.62-1.61Z" fill="currentColor" opacity=".56" />
    </svg>
  )
}

export function CheckIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="m3.3 8.4 2.8 2.75 6.55-6.55" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChevronRightIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="m6.1 3.7 4.25 4.3L6.1 12.3" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChevronDownIcon({ size = 13, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="m3.8 6 4.2 4.2L12.2 6" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function InfoIcon({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <circle cx="8" cy="8" r="6.1" stroke="currentColor" strokeWidth="1.25" />
      <path d="M8 7.1v4" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      <circle cx="8" cy="4.95" r=".85" fill="currentColor" />
    </svg>
  )
}

export function CloseIcon({ size = 11, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true" className={className}>
      <path d="m2.5 2.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function ClockIcon({ size = 12, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.25" />
      <path d="M8 4.6V8l2.3 1.45" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
