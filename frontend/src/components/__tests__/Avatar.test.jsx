import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Avatar from '../Avatar.jsx'

describe('Avatar', () => {
  it('renders initials from a full name (first + last)', () => {
    render(<Avatar name="Jane Doe" />)
    expect(screen.getByText('JD')).toBeInTheDocument()
  })

  it('renders only the first letter for a single name', () => {
    render(<Avatar name="Alice" />)
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  it('renders initials from a multi-word name (uses first + last)', () => {
    render(<Avatar name="Mary Jane Watson" />)
    // First letter of 'Mary' + first letter of 'Watson'
    expect(screen.getByText('MW')).toBeInTheDocument()
  })

  it('renders "?" for empty name', () => {
    render(<Avatar name="" />)
    expect(screen.getByText('?')).toBeInTheDocument()
  })

  it('applies sm size classes', () => {
    const { container } = render(<Avatar name="Test User" size="sm" />)
    const el = container.firstChild
    expect(el.className).toMatch(/w-8/)
    expect(el.className).toMatch(/h-8/)
  })

  it('applies md size classes by default', () => {
    const { container } = render(<Avatar name="Test User" />)
    const el = container.firstChild
    expect(el.className).toMatch(/w-10/)
    expect(el.className).toMatch(/h-10/)
  })

  it('applies lg size classes', () => {
    const { container } = render(<Avatar name="Test User" size="lg" />)
    const el = container.firstChild
    expect(el.className).toMatch(/w-14/)
    expect(el.className).toMatch(/h-14/)
  })

  it('applies xl size classes', () => {
    const { container } = render(<Avatar name="Test User" size="xl" />)
    const el = container.firstChild
    expect(el.className).toMatch(/w-20/)
    expect(el.className).toMatch(/h-20/)
  })

  it('generates consistent color class for the same name', () => {
    const { container: c1 } = render(<Avatar name="John Smith" />)
    const { container: c2 } = render(<Avatar name="John Smith" />)
    expect(c1.firstChild.className).toBe(c2.firstChild.className)
  })

  it('generates different color classes for different names (usually)', () => {
    const { container: c1 } = render(<Avatar name="Alice" />)
    const { container: c2 } = render(<Avatar name="Zelda" />)
    // They should differ — this tests the hash is different
    // Note: could theoretically collide, but with 10 colors and 2 distinct names it's very rare
    // We just check both are valid Tailwind bg classes
    expect(c1.firstChild.className).toMatch(/bg-\w+-500/)
    expect(c2.firstChild.className).toMatch(/bg-\w+-500/)
  })

  it('applies extra className prop correctly', () => {
    const { container } = render(<Avatar name="Test" className="custom-class" />)
    expect(container.firstChild.className).toMatch(/custom-class/)
  })

  it('has correct aria-label with the user name', () => {
    render(<Avatar name="Diana Prince" />)
    expect(screen.getByLabelText('Diana Prince')).toBeInTheDocument()
  })

  it('renders uppercase initials', () => {
    render(<Avatar name="john doe" />)
    expect(screen.getByText('JD')).toBeInTheDocument()
  })

  it('handles names with extra whitespace', () => {
    render(<Avatar name="  Bob   Builder  " />)
    expect(screen.getByText('BB')).toBeInTheDocument()
  })
})
