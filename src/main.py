import os, time
from fastapi import FastAPI, HTTPException
from src.core.config import settings
from src.api.routes import microorganismos, usuarios, publicaciones, comentarios, cuestionarios, resultado_cuest, pruebas, resultados, medios, buscador
import src.models  
from src.crud import usuario as usuario_crud
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi import Request, Depends
from fastapi.responses import HTMLResponse, RedirectResponse, FileResponse
from sqlalchemy.orm import Session
from src.api.deps import get_db
from starlette.middleware.sessions import SessionMiddleware

# Crea la instancia principal de la app 
app = FastAPI(title=settings.PROJECT_NAME, version=settings.PROJECT_VERSION)
@app.middleware("http")
async def verificar_sesion(request: Request, call_next):
    expira_en = request.session.get("expira_en")
    if expira_en is not None and time.time() >= expira_en:
        request.session.clear()
    elif request.session and expira_en is None:
        request.session.clear()
    response = await call_next(request)
    return response
app.mount("/static", StaticFiles(directory="src/static"), name="static")
templates = Jinja2Templates(directory="src/templates")

@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    return FileResponse("src/static/img/logoPNG.png")

@app.get("/")
async def inicio(request: Request, db: Session = Depends(get_db)):
    usuario = None
    mostrar_tutorial = False
    id_usuario = request.session.get("id_usuario")
    if id_usuario:
        usuario = usuario_crud.get_usuario_by_id(db, id_usuario)
        if usuario and usuario.estado is not False:
            mostrar_tutorial = not usuario.tutorial_visto
    return templates.TemplateResponse(
        "index.html", 
        {
            "request": request,
            "usuario": usuario,
            "mostrar_tutorial": mostrar_tutorial,
            "app_mode": False
        }
    )

# ruta para las demas paginas 
@app.get("/identificacion")
async def identificacion(request: Request, db: Session = Depends(get_db)):
    usuario = None
    id_usuario = request.session.get("id_usuario")
    if id_usuario:
        usuario = usuario_crud.get_usuario_by_id(db, id_usuario)
    return templates.TemplateResponse(
        "identificacion.html",
        {
            "request": request,
            "usuario": usuario,
            "app_mode": True
        }
    )
@app.get("/buscarbacteria")
async def buscarbacteria(request: Request, db: Session = Depends(get_db)):
    usuario = None
    id_usuario = request.session.get("id_usuario")
    if id_usuario:
        usuario = usuario_crud.get_usuario_by_id(db, id_usuario)
    return templates.TemplateResponse(
        "buscarbacteria.html",
        {
            "request": request,
            "usuario": usuario,
            "app_mode": True
        }
    )

@app.get("/escaner")
async def escaner(request: Request, db: Session = Depends(get_db)):
    usuario = None
    id_usuario = request.session.get("id_usuario")

    if id_usuario:
        usuario = usuario_crud.get_usuario_by_id(db, id_usuario)

    return templates.TemplateResponse(
        "escaner.html",
        {
            "request": request,
            "usuario": usuario,
            "app_mode": True
        }
    )

@app.get("/login")
def login(request: Request):
    return templates.TemplateResponse(
        "login.html",
        {"request": request}
    )
@app.get("/perfil", response_class=HTMLResponse)
async def perfil(request: Request, db: Session = Depends(get_db)):

    id_usuario = request.session.get("id_usuario")

    if not id_usuario:
        return RedirectResponse(
            url="/login",
            status_code=303
        )

    usuario = usuario_crud.get_usuario_by_id(db, id_usuario)

    if not usuario:
        return RedirectResponse(
            url="/login",
            status_code=303
        )

    return templates.TemplateResponse(
        "perfil.html",
        {
            "request": request,
            "usuario": usuario,
            "app_mode": False,
            "hide_navbar": True
        }
    )
@app.get("/logout")
async def logout(request: Request):

    request.session.clear()

    return RedirectResponse(
        url="/",
        status_code=303
    )
@app.get("/sobre-nosotros", response_class=HTMLResponse)
async def sobre_nosotros(request: Request):

    return templates.TemplateResponse(
        "sobre_nosotros.html",
        {
            "request": request,
            "hide_navbar": True,
            "app_mode": False
        }
    )

@app.get("/diccionario")
async def diccionario(request: Request, db: Session = Depends(get_db)):
    usuario = None
    id_usuario = request.session.get("id_usuario")
    if id_usuario:
        usuario = usuario_crud.get_usuario_by_id(db, id_usuario)
    return templates.TemplateResponse(
        "diccionario.html",
        {
            "request": request,
            "usuario": usuario,
            "app_mode": False
        }
    )

@app.get("/foro", response_class=HTMLResponse)
async def foro(request: Request, db: Session = Depends(get_db)):
    usuario = None
    id_usuario = request.session.get("id_usuario")
    if id_usuario:
        usuario = usuario_crud.get_usuario_by_id(db, id_usuario)
    
    return templates.TemplateResponse(
        "foro.html",
        {
            "request": request,
            "usuario": usuario,
            "app_mode": False
        }
    )

@app.get("/historial", response_class=HTMLResponse)
async def historial(request: Request, db: Session = Depends(get_db)):

    id_usuario = request.session.get("id_usuario")

    if not id_usuario:
        raise HTTPException(
            status_code=401,
            detail="Necesitas iniciar sesión para consultar tu historial."
        )

    usuario = usuario_crud.get_usuario_by_id(db, id_usuario)

    if not usuario or usuario.estado is False:
        request.session.clear()
        raise HTTPException(
            status_code=401,
            detail="Tu sesión no es válida. Inicia sesión para continuar."
        )

    return templates.TemplateResponse(
        "historial.html",
        {
            "request": request,
            "usuario": usuario,
            "app_mode": True
        }
    )

app.add_middleware(
    SessionMiddleware,
    secret_key = os.getenv("SECRET_KEY"),
    session_cookie="biogram_session",
    max_age = 60 * 60 * 24 * 30,
    same_site="lax"
)

# Rutas del Swagger del FastAPI para hacer peticiones a la base de datos
app.include_router(usuarios.router, prefix='/usuarios', tags=['Etiquetas (usuarios)'])
app.include_router(publicaciones.router, prefix='/publicaciones', tags=['Etiquetas (publicaciones)'])
app.include_router(comentarios.router, prefix='/comentarios', tags=['Etiquetas (comentarios)'])
app.include_router(cuestionarios.router, prefix='/cuestionarios', tags=['Etiquetas (cuestionarios)'])
app.include_router(resultado_cuest.router, prefix='/resultados_cuestionarios', tags=['Etiquetas (resultados_cuestionarios)'])
app.include_router(pruebas.router, prefix='/pruebas', tags=['Etiquetas (pruebas)'])
app.include_router(resultados.router, prefix='/resultados', tags=['Etiquetas (resultados)'])
app.include_router(microorganismos.router, prefix='/microorganismos', tags=['Etiquetas (microorganismos)'])
app.include_router(medios.router, prefix='/medios', tags=['Etiquetas (medios)'])
app.include_router(buscador.router, prefix='/buscar', tags=['Etiquetas (buscador)'])
