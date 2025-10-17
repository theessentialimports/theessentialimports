import { getCartCount } from '../lib/cart';
import { getCurrentUser } from '../lib/auth';
import NavClient from './NavbarClient';

export async function Navbar() {
  const [count, user] = await Promise.all([getCartCount(), getCurrentUser()]);
  return <NavClient count={count} user={user} />;
}
