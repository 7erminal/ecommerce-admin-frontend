import { useState } from 'react';

export function ErrorReference({ requestId }: { requestId?: string }) {
  const [copied, setCopied] = useState(false);
  if (!requestId) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(requestId);
      setCopied(true);
    } catch { setCopied(false); }
  };
  return <span>Reference: {requestId.slice(0, 8)}{' '}<button type="button" onClick={() => void copy()}>{copied ? 'Copied' : 'Copy'}</button></span>;
}
