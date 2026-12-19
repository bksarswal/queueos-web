'use client';

import { useState } from 'react';
import { Button, Card, Input } from 'antd';
import { QRCodeSVG } from 'qrcode.react';

interface BranchQrProps {
  url: string;
}

export const BranchQr = ({ url }: BranchQrProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Card className="max-w-md">
      <div className="flex flex-col items-center gap-4">
        <div data-testid="branch-qr" data-qr-value={url}>
          <QRCodeSVG value={url} size={200} />
        </div>
        <Input value={url} readOnly aria-label="Branch public link" />
        <div className="flex w-full gap-2 print:hidden">
          <Button onClick={handleCopy} block>
            {copied ? 'Copied!' : 'Copy Link'}
          </Button>
          <Button type="primary" onClick={handlePrint} block>
            Print QR
          </Button>
        </div>
      </div>
    </Card>
  );
};
