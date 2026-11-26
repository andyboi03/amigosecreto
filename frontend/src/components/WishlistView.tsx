const URL_PATTERN = /(https?:\/\/[^\s]+)/g;

function linkify(text: string) {
  const parts = text.split(URL_PATTERN);
  return parts.map((part, index) => {
    if (!/^https?:\/\//.test(part)) {
      return <span key={index}>{part}</span>;
    }
    const href = part.replace(/[.,)]+$/, '');
    const trailing = part.slice(href.length);
    return (
      <span key={index}>
        <a href={href} target="_blank" rel="noopener noreferrer">{href}</a>
        {trailing}
      </span>
    );
  });
}

interface WishlistViewProps {
  text?: string | null;
  link?: string | null;
  image?: string | null;
  compact?: boolean;
}

export default function WishlistView({ text, link, image, compact = false }: WishlistViewProps) {
  return (
    <div className={compact ? 'wishlist-view compact' : 'wishlist-view'}>
      {text && <p className="wishlist-text">{linkify(text)}</p>}
      {link && (
        <a className="wishlist-link" href={link} target="_blank" rel="noopener noreferrer">
          Ver regalo
        </a>
      )}
      {image && <img className="wishlist-photo" src={image} alt="Foto del regalo" />}
    </div>
  );
}

export function hasWishlist(text?: string | null, link?: string | null, image?: string | null) {
  return Boolean(text || link || image);
}
