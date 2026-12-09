import { ArrowUpRight, Instagram, Linkedin, Twitter } from 'lucide-react';
import { Brand } from './Header.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-column">
          <Brand light />
          <p>Good things, right around the corner.<br />Freshness meets speed, every day.</p>
          <div className="social-links">
            <a href="https://www.instagram.com/" aria-label="Instagram"><Instagram size={17} /></a>
            <a href="https://www.linkedin.com/" aria-label="LinkedIn"><Linkedin size={17} /></a>
            <a href="https://x.com/" aria-label="X"><Twitter size={17} /></a>
          </div>
        </div>
        <div className="footer-link-column"><strong>Explore</strong><a href="/#shop">Shop all <ArrowUpRight size={13} /></a><a href="/#categories">Categories <ArrowUpRight size={13} /></a><a href="/#story">Our story <ArrowUpRight size={13} /></a></div>
        <div className="footer-link-column"><strong>Say hello</strong><a href="mailto:hello@dashora.demo">hello@dashora.demo <ArrowUpRight size={13} /></a><span>Bengaluru, India</span><span>Demo experience only</span></div>
        <div className="footer-note"><span className="footer-spark">✳</span><p>More time for<br /><em>the good stuff.</em></p></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} DASHORA. Made for everyday living.</span><span>Freshness meets speed <i>✳</i></span></div>
    </footer>
  );
}
