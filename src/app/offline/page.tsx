"use client";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 text-center">
      <div className="space-y-4 max-w-md">
        <h1 className="text-4xl font-bold">You are offline</h1>
        <p className="text-muted-foreground">
          It looks like you've lost your internet connection. Don't worry, you can still export the image if you've already loaded it.
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md font-medium"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
