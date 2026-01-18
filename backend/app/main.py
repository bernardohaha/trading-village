"""Trading Village - FastAPI Application Entry Point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.routes.npcs import router as npc_router
from app.api.routes.portfolio import router as portfolio_router
from app.api.routes.trades import router as trades_router

# Initialize FastAPI app
app = FastAPI(
    title="Trading Village API",
    description="Personal cryptocurrency trading dashboard connected to Binance Spot",
    version="0.1.0",
    debug=settings.debug,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API routes
app.include_router(npc_router)
app.include_router(portfolio_router)
app.include_router(trades_router)


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Trading Village API",
        "version": "0.1.0",
        "status": "running"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "trading-village-api"
    }


@app.on_event("startup")
async def startup_event():
    """Initialize services on startup."""
    print("[*] Trading Village API starting...")
    print(f"[*] Debug mode: {settings.debug}")
    print(f"[*] Frontend URL: {settings.frontend_url}")


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown."""
    print("[*] Trading Village API shutting down...")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
    )
