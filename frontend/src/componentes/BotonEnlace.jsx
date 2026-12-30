import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function BotonEnlace({ variant, size, className, ...props }) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
