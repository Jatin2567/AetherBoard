import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, QrCode, Wifi, Shield, Eye, Edit3 } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomId: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, roomId }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedViewer, setCopiedViewer] = useState(false);
  const [lanUrl, setLanUrl] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;

    fetch('/api/lan-info')
      .then(res => res.json())
      .then(info => {
        const base = info.lanUrl || window.location.origin;
        const fullUrl = `${base}/?room=${encodeURIComponent(roomId)}`;
        setLanUrl(fullUrl);

        QRCode.toDataURL(fullUrl, {
          width: 240,
          margin: 1.5,
          color: {
            dark: '#0f172a',
            light: '#ffffff'
          }
        }).then(url => setQrDataUrl(url)).catch(console.error);
      })
      .catch(() => {
        const fallbackUrl = `${window.location.origin}/?room=${encodeURIComponent(roomId)}`;
        setLanUrl(fallbackUrl);
        QRCode.toDataURL(fallbackUrl, { width: 240, margin: 1.5 })
          .then(url => setQrDataUrl(url))
          .catch(console.error);
      });
  }, [isOpen, roomId]);

  if (!isOpen) return null;

  const handleCopy = (url: string, isViewer = false) => {
    navigator.clipboard.writeText(url);
    if (isViewer) {
      setCopiedViewer(true);
      setTimeout(() => setCopiedViewer(false), 2000);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const viewerUrl = `${lanUrl}&role=viewer`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 select-none animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl text-slate-100 relative">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-sky-400" />
            <h3 className="font-bold text-base text-white">Join Classroom Whiteboard</h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 flex flex-col items-center">
          {/* QR Code Container */}
          <div className="p-3 bg-white rounded-2xl shadow-xl border-4 border-slate-800 mb-3 transition-transform hover:scale-102">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="Classroom Join QR Code" className="w-48 h-48 block rounded-lg" />
            ) : (
              <div className="w-48 h-48 bg-slate-100 animate-pulse rounded-lg flex items-center justify-center text-slate-400 font-mono text-xs">
                Generating QR...
              </div>
            )}
          </div>

          <p className="text-xs text-slate-300 text-center font-sans max-w-xs mb-4">
            Scan with smartphone or tablet camera to instantly join room <span className="font-mono text-sky-400 font-bold">{roomId}</span>.
          </p>

          {/* Links for Editor and Viewer */}
          <div className="w-full space-y-2.5 text-xs font-sans">
            {/* Editor Link */}
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-slate-300 font-medium text-[11px]">
                  <Edit3 className="w-3.5 h-3.5 text-sky-400" />
                  <span>Editor Link (Full Drawing Access)</span>
                </div>
                <div className="font-mono text-[10px] text-slate-400 truncate mt-0.5 select-text">
                  {lanUrl}
                </div>
              </div>
              <button
                onClick={() => handleCopy(lanUrl, false)}
                className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold font-sans flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Viewer Link */}
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-slate-300 font-medium text-[11px]">
                  <Eye className="w-3.5 h-3.5 text-amber-400" />
                  <span>Viewer Link (Read-Only Presentation)</span>
                </div>
                <div className="font-mono text-[10px] text-slate-400 truncate mt-0.5 select-text">
                  {viewerUrl}
                </div>
              </div>
              <button
                onClick={() => handleCopy(viewerUrl, true)}
                className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold font-sans flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
              >
                {copiedViewer ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedViewer ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span className="flex items-center gap-1">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" /> Offline LAN Mode Enabled
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
