import { useState } from "react";

/** A video's own picture, through our server. YouTube adds black bars above and below, and the crop takes them off. */
export default function Cover({ id, className = "", ...rest }) {
  const [gone, setGone] = useState(false);
  return gone ? null : <img src={`/api/pic?id=${id}`} alt="" loading="lazy" decoding="async" onError={() => setGone(true)} className={`object-cover ${className}`} {...rest} />;
}
