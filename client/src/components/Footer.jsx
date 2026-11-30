import { Link } from 'react-router-dom';
import { Clock, Facebook, Instagram, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react';
import Logo from './Logo.jsx';

const quickLinks = [
  { to: '/', label: 'Home' },
  { to: '/pet-types', label: 'Pet Types' },
  { to: '/adoption', label: 'Adoption' },
  { to: '/shop', label: 'Pet Shop' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

const services = [
  { to: '/services', label: 'Pet Grooming' },
  { to: '/services', label: 'Veterinary Care' },
  { to: '/services', label: 'Pet Nutrition' },
  { to: '/services', label: 'Daycare & Boarding' },
  { to: '/book-appointment', label: 'Book an Appointment' },
];

const socials = [
  { href: 'https://facebook.com', label: 'Facebook', Icon: Facebook },
  { href: 'https://instagram.com', label: 'Instagram', Icon: Instagram },
  { href: 'https://twitter.com', label: 'Twitter', Icon: Twitter },
  { href: 'https://youtube.com', label: 'YouTube', Icon: Youtube },
];

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-orange/10 bg-white">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-ink/60">
            PetHub brings expert pet care, adoption, nutrition and veterinary support together in one
            friendly platform. Happy pets, happy life — every single day.
          </p>
          <div className="mt-5 flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-soft text-orange-deep transition hover:bg-orange hover:text-white"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-base font-semibold">Quick Links</h3>
          <ul className="mt-4 space-y-2.5">
            {quickLinks.map((link) => (
              <li key={link.label}>
                <Link to={link.to} className="text-sm text-ink/60 transition hover:text-orange">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-base font-semibold">Our Services</h3>
          <ul className="mt-4 space-y-2.5">
            {services.map((service) => (
              <li key={service.label}>
                <Link to={service.to} className="text-sm text-ink/60 transition hover:text-orange">
                  {service.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-base font-semibold">Contact Information</h3>
          <ul className="mt-4 space-y-3 text-sm text-ink/60">
            <li className="flex gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-orange" />
              <span>PetHub Care Centre, 21 Kothrud Road, Pune, Maharashtra 411038</span>
            </li>
            <li className="flex gap-2.5">
              <Phone size={16} className="mt-0.5 shrink-0 text-orange" />
              <a href="tel:+919876543210" className="hover:text-orange">
                +91 98765 43210
              </a>
            </li>
            <li className="flex gap-2.5">
              <Mail size={16} className="mt-0.5 shrink-0 text-orange" />
              <a href="mailto:hello@pethub.com" className="hover:text-orange">
                hello@pethub.com
              </a>
            </li>
            <li className="flex gap-2.5">
              <Clock size={16} className="mt-0.5 shrink-0 text-orange" />
              <span>Mon – Sat: 9:00 AM – 8:00 PM</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-orange/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink/50 sm:flex-row">
          <p>© {new Date().getFullYear()} PetHub. All rights reserved.</p>
          <p>Happy Pets, Happy Life 🐾</p>
        </div>
      </div>
    </footer>
  );
}
