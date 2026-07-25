import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Dynamic params
    const title = searchParams.get('title') || 'SaimumFrame';
    const description = searchParams.get('desc') || 'Create beautiful profile picture frames instantly in your browser.';
    
    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            backgroundColor: '#0f172a',
            padding: '80px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '40px',
            }}
          >
            <div
              style={{
                background: '#3b82f6',
                color: 'white',
                padding: '8px 24px',
                borderRadius: '12px',
                fontSize: 48,
                fontWeight: 'bold',
                marginRight: '20px',
              }}
            >
              F
            </div>
            <span style={{ fontSize: 64, fontWeight: 'bold', color: 'white' }}>
              SaimumFrame
            </span>
          </div>

          <div
            style={{
              fontSize: 60,
              fontWeight: 'bold',
              color: 'white',
              lineHeight: 1.2,
              marginBottom: '30px',
              maxWidth: '900px',
            }}
          >
            {title}
          </div>
          
          <div
            style={{
              fontSize: 32,
              color: '#94a3b8',
              lineHeight: 1.4,
              maxWidth: '900px',
            }}
          >
            {description}
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: any) {
    console.error(e);
    return new Response('Failed to generate image', { status: 500 });
  }
}
