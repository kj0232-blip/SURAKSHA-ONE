import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

interface QRCodeGeneratorProps {
    data: string;
    size?: number;
    className?: string;
    level?: 'L' | 'M' | 'Q' | 'H';
    onGenerated?: (dataUrl: string) => void;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({
    data,
    size = 256,
    className = '',
    level = 'M',
    onGenerated
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [qrDataUrl, setQrDataUrl] = useState<string>('');
    const [error, setError] = useState<string>('');

    useEffect(() => {
        if (data && canvasRef.current) {
            generateQRCode();
        }
    }, [data, size, level]);

    const generateQRCode = async () => {
        try {
            if (!canvasRef.current) return;

            const options = {
                errorCorrectionLevel: level,
                type: 'image/png' as const,
                quality: 0.92,
                margin: 1,
                width: size,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            };

            // Generate QR code on canvas
            await QRCode.toCanvas(canvasRef.current, data, options);

            // Get data URL for download functionality
            const dataUrl = canvasRef.current.toDataURL('image/png');
            setQrDataUrl(dataUrl);

            if (onGenerated) {
                onGenerated(dataUrl);
            }

            setError('');
        } catch (err) {
            setError('Failed to generate QR code');
            console.error('QR Code generation error:', err);
        }
    };

    const downloadQRCode = () => {
        if (qrDataUrl) {
            const link = document.createElement('a');
            link.download = `user-qr-code-${Date.now()}.png`;
            link.href = qrDataUrl;
            link.click();
        }
    };

    const copyToClipboard = async () => {
        try {
            if (qrDataUrl) {
                // Convert data URL to blob
                const response = await fetch(qrDataUrl);
                const blob = await response.blob();

                // Copy to clipboard
                await navigator.clipboard.write([
                    new ClipboardItem({
                        'image/png': blob
                    })
                ]);

                // You could show a toast notification here
                console.log('QR code copied to clipboard');
            }
        } catch (err) {
            console.error('Failed to copy QR code:', err);
            // Fallback: copy the data as text
            try {
                await navigator.clipboard.writeText(data);
                console.log('QR code data copied as text');
            } catch (textErr) {
                console.error('Failed to copy data as text:', textErr);
            }
        }
    };

    if (error) {
        return (
            <div className={`flex items-center justify-center p-4 bg-red-50 border border-red-200 rounded-lg ${className}`}>
                <p className="text-red-600 text-sm">{error}</p>
            </div>
        );
    }

    return (
        <div className={`flex flex-col items-center space-y-4 ${className}`}>
            <div className="bg-white p-4 rounded-lg shadow-lg border">
                <canvas
                    ref={canvasRef}
                    className="block"
                    style={{ maxWidth: '100%', height: 'auto' }}
                />
            </div>

            {qrDataUrl && (
                <div className="flex gap-2">
                    <button
                        onClick={downloadQRCode}
                        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm font-medium transition-colors"
                    >
                        Download QR Code
                    </button>
                    <button
                        onClick={copyToClipboard}
                        className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md text-sm font-medium transition-colors"
                    >
                        Copy to Clipboard
                    </button>
                </div>
            )}

            <div className="text-center max-w-xs">
                <p className="text-sm text-gray-600 break-all">
                    Data: {data.substring(0, 50)}{data.length > 50 ? '...' : ''}
                </p>
            </div>
        </div>
    );
};

export default QRCodeGenerator;