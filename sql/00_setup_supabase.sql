-- ============================================================
-- CMAC AREQUIPA v4.0 — SCRIPT FINAL COMPLETO CORREGIDO
-- Copiar todo y pegar en: Supabase → SQL Editor → Run
-- ============================================================

-- ── PASO 0: BORRAR TODO (orden correcto con CASCADE) ──────
DROP VIEW IF EXISTS public.vw_pbi_resumen_clientes    CASCADE;
DROP VIEW IF EXISTS public.vw_pbi_transacciones       CASCADE;
DROP VIEW IF EXISTS public.vw_pbi_agencias            CASCADE;
DROP VIEW IF EXISTS public.vw_pbi_asesores            CASCADE;
DROP VIEW IF EXISTS public.vw_pbi_universo_scoring    CASCADE;
DROP VIEW IF EXISTS public.vw_pbi_fichas_campo        CASCADE;
DROP VIEW IF EXISTS public.vw_pbi_calidad_cartera     CASCADE;

DROP TABLE IF EXISTS public.creditos_preaprobados     CASCADE;
DROP TABLE IF EXISTS public.fichas_campo              CASCADE;
DROP TABLE IF EXISTS public.scores_transaccionales    CASCADE;
DROP TABLE IF EXISTS public.features_scoring          CASCADE;
DROP TABLE IF EXISTS public.movimientos_mensuales     CASCADE;
DROP TABLE IF EXISTS public.perfiles_clientes         CASCADE;
DROP TABLE IF EXISTS public.asesores_negocio          CASCADE;
DROP TABLE IF EXISTS public.agencias                  CASCADE;
DROP TABLE IF EXISTS public.cuentas_ahorro            CASCADE;
DROP TABLE IF EXISTS public.solicitudes_prestamo      CASCADE;
DROP TABLE IF EXISTS public.pagos                     CASCADE;
DROP TABLE IF EXISTS public.transacciones             CASCADE;
DROP TABLE IF EXISTS public.cuentas                   CASCADE;
DROP TABLE IF EXISTS public.perfiles                  CASCADE;

DROP FUNCTION IF EXISTS public.handle_new_user()                              CASCADE;
DROP FUNCTION IF EXISTS public.calcular_features_scoring(UUID)                CASCADE;
DROP FUNCTION IF EXISTS public.calcular_score_transaccional(UUID)             CASCADE;
DROP FUNCTION IF EXISTS public.evaluar_credito_campo(UUID, NUMERIC, INT)      CASCADE;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================
-- TABLA: perfiles
-- ============================================================
CREATE TABLE public.perfiles (
  id         UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT        NOT NULL,
  nombre     TEXT        NOT NULL DEFAULT '',
  apellido   TEXT        NOT NULL DEFAULT '',
  dni        TEXT        UNIQUE,
  telefono   TEXT,
  rol        TEXT        NOT NULL DEFAULT 'cliente'
               CHECK (rol IN ('cliente','asesor','admin','gerente')),
  activo     BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public AS $$
BEGIN
  INSERT INTO public.perfiles (id, email, nombre, apellido, rol)
  VALUES (
    NEW.id, NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nombre',  SPLIT_PART(NEW.email,'@',1)),
    COALESCE(NEW.raw_user_meta_data->>'apellido',''),
    COALESCE(NEW.raw_user_meta_data->>'rol', 'cliente')
  ) ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Crear perfiles para usuarios que YA EXISTEN
INSERT INTO public.perfiles (id, email, nombre, apellido, rol)
SELECT
  id, email,
  COALESCE(raw_user_meta_data->>'nombre', SPLIT_PART(email,'@',1)),
  COALESCE(raw_user_meta_data->>'apellido',''),
  COALESCE(raw_user_meta_data->>'rol','cliente')
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- TABLA: cuentas
-- ============================================================
CREATE TABLE public.cuentas (
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo          TEXT          NOT NULL CHECK (tipo IN ('corriente','ahorro')),
  numero_cuenta TEXT          NOT NULL UNIQUE,
  saldo         NUMERIC(12,2) NOT NULL DEFAULT 0,
  moneda        TEXT          NOT NULL DEFAULT 'PEN' CHECK (moneda IN ('PEN','USD')),
  estado        TEXT          NOT NULL DEFAULT 'activa'
                  CHECK (estado IN ('activa','bloqueada','cerrada')),
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_cuentas_user_id ON public.cuentas(user_id);

-- ============================================================
-- TABLA: transacciones
-- ============================================================
CREATE TABLE public.transacciones (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cuenta_id   UUID          REFERENCES public.cuentas(id) ON DELETE SET NULL,
  tipo        TEXT          NOT NULL CHECK (tipo IN ('debito','credito')),
  descripcion TEXT          NOT NULL,
  monto       NUMERIC(12,2) NOT NULL CHECK (monto > 0),
  saldo_post  NUMERIC(12,2),
  canal       TEXT          DEFAULT 'homebanking'
                CHECK (canal IN ('homebanking','app_movil','ventanilla','atm','api')),
  referencia  TEXT,
  fecha       TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_transacciones_user_id ON public.transacciones(user_id);
CREATE INDEX idx_transacciones_fecha   ON public.transacciones(fecha);
CREATE INDEX idx_transacciones_cuenta  ON public.transacciones(cuenta_id);

-- ============================================================
-- TABLA: pagos
-- ============================================================
CREATE TABLE public.pagos (
  id              UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  servicio        TEXT          NOT NULL
    CHECK (servicio IN ('agua','luz','cable','telefono','gas','internet','municipio')),
  numero_contrato TEXT          NOT NULL,
  empresa         TEXT,
  monto           NUMERIC(10,2) NOT NULL CHECK (monto > 0),
  estado          TEXT          NOT NULL DEFAULT 'completado'
    CHECK (estado IN ('completado','pendiente','rechazado')),
  canal           TEXT          DEFAULT 'homebanking',
  fecha           TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_pagos_user_id ON public.pagos(user_id);

-- ============================================================
-- TABLA: solicitudes_prestamo
-- ============================================================
CREATE TABLE public.solicitudes_prestamo (
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  monto         NUMERIC(12,2) NOT NULL CHECK (monto > 0),
  plazo_meses   INTEGER       NOT NULL CHECK (plazo_meses BETWEEN 3 AND 84),
  tasa_anual    NUMERIC(5,2)  NOT NULL,
  cuota_mensual NUMERIC(10,2) NOT NULL,
  proposito     TEXT,
  tasa_mensual  NUMERIC(8,6)  GENERATED ALWAYS AS (POWER(1+tasa_anual,1.0/12)-1) STORED,
  estado        TEXT          NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente','en_evaluacion','aprobado','rechazado','desembolsado')),
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_solicitudes_user_id ON public.solicitudes_prestamo(user_id);

-- ============================================================
-- TABLA: cuentas_ahorro
-- ============================================================
CREATE TABLE public.cuentas_ahorro (
  id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cuenta_id         UUID          REFERENCES public.cuentas(id),
  saldo             NUMERIC(12,2) NOT NULL DEFAULT 0,
  meta_ahorro       NUMERIC(12,2) NOT NULL DEFAULT 10000,
  tasa_interes      NUMERIC(5,4)  NOT NULL DEFAULT 0.035,
  tipo_plazo        TEXT          DEFAULT 'libre'
    CHECK (tipo_plazo IN ('libre','plazo_fijo_30','plazo_fijo_90','plazo_fijo_180')),
  fecha_apertura    DATE          NOT NULL DEFAULT CURRENT_DATE,
  fecha_vencimiento DATE,
  activa            BOOLEAN       NOT NULL DEFAULT TRUE
);
CREATE INDEX idx_cuentas_ahorro_user_id ON public.cuentas_ahorro(user_id);

-- ============================================================
-- TABLA: agencias
-- ============================================================
CREATE TABLE public.agencias (
  id           SERIAL      PRIMARY KEY,
  codigo       TEXT        NOT NULL UNIQUE,
  nombre       TEXT        NOT NULL,
  region       TEXT        NOT NULL,
  departamento TEXT        NOT NULL,
  provincia    TEXT        NOT NULL,
  distrito     TEXT        NOT NULL,
  direccion    TEXT,
  jefe_agencia TEXT,
  activa       BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLA: asesores_negocio
-- ============================================================
CREATE TABLE public.asesores_negocio (
  id                        SERIAL        PRIMARY KEY,
  codigo                    TEXT          NOT NULL UNIQUE,
  id_agencia                INT           NOT NULL REFERENCES public.agencias(id),
  nombres                   TEXT          NOT NULL,
  apellidos                 TEXT          NOT NULL,
  dni                       TEXT,
  email                     TEXT,
  telefono                  TEXT,
  nivel                     TEXT          NOT NULL
    CHECK (nivel IN ('Junior I','Junior II','Senior I','Senior II')),
  cartera_clientes_promedio INT           NOT NULL,
  meta_creditos_mes         INT           NOT NULL,
  meta_monto_mes            NUMERIC(14,2) NOT NULL,
  zona_asignada             TEXT,
  activo                    BOOLEAN       NOT NULL DEFAULT TRUE,
  fecha_ingreso             DATE          NOT NULL DEFAULT CURRENT_DATE,
  user_id                   UUID          UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at                TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_asesores_agencia ON public.asesores_negocio(id_agencia);
CREATE INDEX idx_asesores_user_id ON public.asesores_negocio(user_id);

-- ============================================================
-- TABLAS DE SCORING
-- ============================================================
CREATE TABLE public.perfiles_clientes (
  id                       UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  UUID          NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  nombres                  TEXT          NOT NULL DEFAULT '',
  apellidos                TEXT          NOT NULL DEFAULT '',
  dni                      TEXT          UNIQUE,
  fecha_nacimiento         DATE,
  edad                     SMALLINT,
  genero                   TEXT          CHECK (genero IN ('M','F','otro')),
  telefono                 TEXT,
  distrito                 TEXT,
  provincia                TEXT,
  departamento             TEXT,
  nombre_negocio           TEXT,
  tipo_negocio             TEXT,
  direccion_negocio        TEXT,
  lat_negocio              NUMERIC(10,7),
  lng_negocio              NUMERIC(10,7),
  antiguedad_negocio_meses INT           DEFAULT 0,
  tenencia_local           TEXT
    CHECK (tenencia_local IN ('alquilado_sin_contrato','alquilado_con_contrato','propio')),
  num_entidades_sbs        SMALLINT      DEFAULT 0,
  calificacion_sbs         TEXT          DEFAULT 'Normal',
  deuda_total_sbs          NUMERIC(12,2) DEFAULT 0,
  estado_cliente           TEXT          NOT NULL DEFAULT 'activo'
    CHECK (estado_cliente IN ('activo','bloqueado','inactivo')),
  created_at               TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_perfiles_clientes_user_id ON public.perfiles_clientes(user_id);
CREATE INDEX idx_perfiles_distrito         ON public.perfiles_clientes(distrito);
CREATE INDEX idx_perfiles_tipo_negocio     ON public.perfiles_clientes(tipo_negocio);

CREATE TABLE public.movimientos_mensuales (
  id                SERIAL        PRIMARY KEY,
  user_id           UUID          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cuenta_id         UUID          REFERENCES public.cuentas(id) ON DELETE SET NULL,
  periodo           TEXT          NOT NULL,
  abonos_mes        NUMERIC(14,2) NOT NULL DEFAULT 0,
  cargos_mes        NUMERIC(14,2) NOT NULL DEFAULT 0,
  saldo_fin_mes     NUMERIC(14,2) NOT NULL DEFAULT 0,
  num_transacciones INT           NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT now(),
  UNIQUE(user_id, cuenta_id, periodo)
);
CREATE INDEX idx_movimientos_user_periodo ON public.movimientos_mensuales(user_id, periodo);

CREATE TABLE public.features_scoring (
  id                       UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  UUID          NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  saldo_promedio           NUMERIC(12,2) NOT NULL DEFAULT 0,
  saldo_minimo             NUMERIC(12,2) NOT NULL DEFAULT 0,
  meses_saldo_positivo     SMALLINT      NOT NULL DEFAULT 0,
  ingreso_promedio         NUMERIC(12,2) NOT NULL DEFAULT 0,
  meses_con_abono          SMALLINT      NOT NULL DEFAULT 0,
  volatilidad_ingresos     NUMERIC(10,4) NOT NULL DEFAULT 0,
  ratio_ahorro_neto        NUMERIC(8,4)  NOT NULL DEFAULT 0,
  depositos_recurrentes    SMALLINT      NOT NULL DEFAULT 0,
  antiguedad_cuenta_meses  INT           NOT NULL DEFAULT 0,
  meses_activos            SMALLINT      NOT NULL DEFAULT 0,
  edad                     SMALLINT      NOT NULL DEFAULT 0,
  num_entidades_sbs        SMALLINT      NOT NULL DEFAULT 0,
  cuota_max_estimada       NUMERIC(10,2) NOT NULL DEFAULT 0,
  monto_max_por_ingreso    NUMERIC(12,2) NOT NULL DEFAULT 0,
  periodos_analizados      SMALLINT      NOT NULL DEFAULT 0,
  fecha_calculo            TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE public.scores_transaccionales (
  id                    UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID      NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  pts_saldo             SMALLINT  NOT NULL DEFAULT 0,
  pts_regularidad       SMALLINT  NOT NULL DEFAULT 0,
  pts_disciplina        SMALLINT  NOT NULL DEFAULT 0,
  pts_vinculo           SMALLINT  NOT NULL DEFAULT 0,
  pts_riesgo            SMALLINT  NOT NULL DEFAULT 0,
  score_transaccional   SMALLINT  GENERATED ALWAYS AS (
    pts_saldo+pts_regularidad+pts_disciplina+pts_vinculo+pts_riesgo) STORED,
  segmento_preliminar   TEXT      GENERATED ALWAYS AS (
    CASE
      WHEN (pts_saldo+pts_regularidad+pts_disciplina+pts_vinculo+pts_riesgo)>=600 THEN 'PREMIER'
      WHEN (pts_saldo+pts_regularidad+pts_disciplina+pts_vinculo+pts_riesgo)>=440 THEN 'ESTANDAR'
      WHEN (pts_saldo+pts_regularidad+pts_disciplina+pts_vinculo+pts_riesgo)>=280 THEN 'BASICO'
      ELSE 'NO_APLICA'
    END) STORED,
  monto_hipotesis       NUMERIC(12,2) NOT NULL DEFAULT 0,
  ingreso_promedio_ref  NUMERIC(12,2) NOT NULL DEFAULT 0,
  cuota_max_ref         NUMERIC(10,2) NOT NULL DEFAULT 0,
  es_valido             BOOLEAN       NOT NULL DEFAULT TRUE,
  motivo_invalido       TEXT,
  fecha_calculo         TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE public.fichas_campo (
  id                       UUID      PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  UUID      NOT NULL REFERENCES auth.users(id),
  score_id                 UUID      REFERENCES public.scores_transaccionales(id),
  asesor_nombre            TEXT      NOT NULL,
  agencia                  TEXT      NOT NULL,
  fecha_visita             DATE      NOT NULL,
  hora_inicio              TIME,
  hora_fin                 TIME,
  negocio_verificado       BOOLEAN   NOT NULL DEFAULT FALSE,
  motivo_no_verificado     TEXT,
  antiguedad_negocio       TEXT CHECK (antiguedad_negocio IN ('menos_1_anio','1_a_3_anios','mas_3_anios')),
  pts_antiguedad           SMALLINT  NOT NULL DEFAULT 0,
  tenencia_local           TEXT CHECK (tenencia_local IN ('alquilado_sin_contrato','alquilado_con_contrato','propio')),
  pts_tenencia             SMALLINT  NOT NULL DEFAULT 0,
  direccion_verificada     TEXT,
  pts_f1                   SMALLINT  GENERATED ALWAYS AS (pts_antiguedad+pts_tenencia) STORED,
  ventas_diarias_rango     TEXT CHECK (ventas_diarias_rango IN ('menos_50','50_a_150','151_a_300','mas_300')),
  pts_ventas               SMALLINT  NOT NULL DEFAULT 0,
  ventas_mensuales_est     NUMERIC(10,2),
  gastos_fijos_mes         NUMERIC(10,2),
  ratio_gastos             TEXT CHECK (ratio_gastos IN ('mas_80pct','50_a_80pct','menos_50pct')),
  pts_gastos               SMALLINT  NOT NULL DEFAULT 0,
  ingreso_consistente      BOOLEAN   NOT NULL DEFAULT TRUE,
  obs_inconsistencia       TEXT,
  pts_f2                   SMALLINT  GENERATED ALWAYS AS (pts_ventas+pts_gastos) STORED,
  tiene_deuda_informal     TEXT CHECK (tiene_deuda_informal IN ('si_significativa','si_menor','no')),
  pts_deuda_informal       SMALLINT  NOT NULL DEFAULT 0,
  monto_deuda_informal     NUMERIC(10,2) NOT NULL DEFAULT 0,
  detalle_deuda            TEXT,
  participa_pandero        TEXT CHECK (participa_pandero IN ('si_mayor_cuota','si_menor_cuota','no')),
  pts_pandero              SMALLINT  NOT NULL DEFAULT 0,
  aporte_pandero_mes       NUMERIC(8,2) NOT NULL DEFAULT 0,
  pts_f3                   SMALLINT  GENERATED ALWAYS AS (pts_deuda_informal+pts_pandero) STORED,
  stock_visible            TEXT CHECK (stock_visible IN ('escaso','moderado','abundante')),
  pts_stock                SMALLINT  NOT NULL DEFAULT 0,
  activos_hogar            TEXT CHECK (activos_hogar IN ('ninguno','al_menos_uno')),
  pts_activos              SMALLINT  NOT NULL DEFAULT 0,
  descripcion_activos      TEXT,
  pts_f4                   SMALLINT  GENERATED ALWAYS AS (pts_stock+pts_activos) STORED,
  caracter_resultado       TEXT NOT NULL DEFAULT 'sin_penalidad'
    CHECK (caracter_resultado IN ('sin_penalidad','alerta','veto')),
  obs_caracter             TEXT,
  score_campo              SMALLINT  GENERATED ALWAYS AS (
    pts_antiguedad+pts_tenencia+pts_ventas+pts_gastos+
    pts_deuda_informal+pts_pandero+pts_stock+pts_activos) STORED,
  score_transaccional_ref  SMALLINT,
  score_final              SMALLINT  GENERATED ALWAYS AS (
    score_transaccional_ref+(pts_antiguedad+pts_tenencia+pts_ventas+pts_gastos+
    pts_deuda_informal+pts_pandero+pts_stock+pts_activos)) STORED,
  segmento_resultante      TEXT GENERATED ALWAYS AS (
    CASE
      WHEN negocio_verificado=FALSE  THEN 'DESCALIFICADO'
      WHEN caracter_resultado='veto' THEN 'DESCALIFICADO'
      WHEN (score_transaccional_ref+pts_antiguedad+pts_tenencia+pts_ventas+pts_gastos+
            pts_deuda_informal+pts_pandero+pts_stock+pts_activos)>=750 THEN 'PREMIER'
      WHEN (score_transaccional_ref+pts_antiguedad+pts_tenencia+pts_ventas+pts_gastos+
            pts_deuda_informal+pts_pandero+pts_stock+pts_activos)>=550 THEN 'ESTANDAR'
      WHEN (score_transaccional_ref+pts_antiguedad+pts_tenencia+pts_ventas+pts_gastos+
            pts_deuda_informal+pts_pandero+pts_stock+pts_activos)>=350 THEN 'BASICO'
      ELSE 'NO_APLICA'
    END) STORED,
  monto_aprobado_propuesto NUMERIC(12,2),
  plazo_propuesto_meses    SMALLINT,
  cuota_estimada           NUMERIC(10,2),
  recomendacion_asesor     TEXT CHECK (recomendacion_asesor IN ('aprobar','aprobar_monto_reducido','elevar_comite','rechazar')),
  obs_finales              TEXT,
  comite_resolucion        TEXT CHECK (comite_resolucion IN ('aprobado','aprobado_ajuste','rechazado')),
  comite_monto_final       NUMERIC(12,2),
  comite_plazo_final       SMALLINT,
  comite_motivo_rechazo    TEXT,
  jefe_agencia             TEXT,
  fecha_comite             DATE,
  estado_ficha             TEXT NOT NULL DEFAULT 'en_proceso'
    CHECK (estado_ficha IN ('en_proceso','completada','cancelada')),
  id_asesor                INT REFERENCES public.asesores_negocio(id) ON DELETE SET NULL,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_fichas_user_id       ON public.fichas_campo(user_id);
CREATE INDEX idx_fichas_fecha_visita  ON public.fichas_campo(fecha_visita);
CREATE INDEX idx_fichas_agencia_fecha ON public.fichas_campo(agencia, fecha_visita DESC);
CREATE INDEX idx_fichas_id_asesor     ON public.fichas_campo(id_asesor);

CREATE TABLE public.creditos_preaprobados (
  id                  UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID          NOT NULL REFERENCES auth.users(id),
  ficha_id            UUID          REFERENCES public.fichas_campo(id),
  score_id            UUID          REFERENCES public.scores_transaccionales(id),
  segmento            TEXT          NOT NULL,
  score_transaccional SMALLINT      NOT NULL,
  score_campo         SMALLINT      NOT NULL,
  score_final         SMALLINT      NOT NULL,
  monto_hipotesis     NUMERIC(12,2),
  monto_aprobado      NUMERIC(12,2) NOT NULL,
  plazo_meses         SMALLINT      NOT NULL,
  tasa_tea            NUMERIC(6,4)  NOT NULL DEFAULT 0.60,
  cuota_mensual       NUMERIC(10,2),
  variacion_monto_pct NUMERIC(6,4)  GENERATED ALWAYS AS (
    CASE WHEN monto_hipotesis>0 THEN (monto_aprobado-monto_hipotesis)/monto_hipotesis
    ELSE NULL END) STORED,
  estado              TEXT NOT NULL DEFAULT 'preaprobado'
    CHECK (estado IN ('preaprobado','contactado','visita_agendada','visita_realizada',
                      'en_comite','aprobado','rechazado','desembolsado','cancelado')),
  fecha_preaprobacion DATE NOT NULL DEFAULT CURRENT_DATE,
  fecha_contacto      DATE,
  fecha_visita        DATE,
  fecha_aprobacion    DATE,
  fecha_desembolso    DATE,
  dias_mora           SMALLINT NOT NULL DEFAULT 0,
  estado_pago         TEXT NOT NULL DEFAULT 'al_dia'
    CHECK (estado_pago IN ('al_dia','atraso_leve','atraso_30','atraso_90','castigado')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_creditos_user_id     ON public.creditos_preaprobados(user_id);
CREATE INDEX idx_creditos_estado      ON public.creditos_preaprobados(estado);
CREATE INDEX idx_creditos_user_estado ON public.creditos_preaprobados(user_id, estado);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.perfiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cuentas               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transacciones         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitudes_prestamo  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cuentas_ahorro        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agencias              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asesores_negocio      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfiles_clientes     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movimientos_mensuales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.features_scoring      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scores_transaccionales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fichas_campo          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creditos_preaprobados ENABLE ROW LEVEL SECURITY;

-- perfiles
CREATE POLICY "perfiles_select" ON public.perfiles FOR SELECT
  USING ((SELECT auth.uid()) = id OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "perfiles_insert" ON public.perfiles FOR INSERT
  WITH CHECK ((SELECT auth.uid()) = id);
CREATE POLICY "perfiles_update" ON public.perfiles FOR UPDATE
  USING ((SELECT auth.uid()) = id);

-- cuentas
CREATE POLICY "cuentas_select" ON public.cuentas FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "cuentas_insert" ON public.cuentas FOR INSERT WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "cuentas_update" ON public.cuentas FOR UPDATE
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('admin','gerente')));

-- transacciones
CREATE POLICY "transacciones_select" ON public.transacciones FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "transacciones_insert" ON public.transacciones FOR INSERT
  WITH CHECK (user_id = (SELECT auth.uid()));

-- pagos
CREATE POLICY "pagos_select" ON public.pagos FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "pagos_insert" ON public.pagos FOR INSERT WITH CHECK (user_id = (SELECT auth.uid()));

-- solicitudes_prestamo
CREATE POLICY "prestamos_select" ON public.solicitudes_prestamo FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "prestamos_insert" ON public.solicitudes_prestamo FOR INSERT
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "prestamos_update" ON public.solicitudes_prestamo FOR UPDATE
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));

-- cuentas_ahorro
CREATE POLICY "ahorro_select" ON public.cuentas_ahorro FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "ahorro_insert" ON public.cuentas_ahorro FOR INSERT
  WITH CHECK (user_id = (SELECT auth.uid()));

-- agencias y asesores
CREATE POLICY "agencias_select" ON public.agencias FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid())));
CREATE POLICY "agencias_write" ON public.agencias FOR ALL
  USING (EXISTS (SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('admin','gerente')));
CREATE POLICY "asesores_select" ON public.asesores_negocio FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid())));
CREATE POLICY "asesores_write" ON public.asesores_negocio FOR ALL
  USING (EXISTS (SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('admin','gerente')));

-- scoring
CREATE POLICY "perfiles_clientes_all" ON public.perfiles_clientes FOR ALL
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "movimientos_select" ON public.movimientos_mensuales FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "features_select" ON public.features_scoring FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "scores_select" ON public.scores_transaccionales FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "fichas_select" ON public.fichas_campo FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "fichas_write" ON public.fichas_campo FOR ALL
  USING (EXISTS (SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "creditos_select" ON public.creditos_preaprobados FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR EXISTS (
    SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));
CREATE POLICY "creditos_write" ON public.creditos_preaprobados FOR ALL
  USING (EXISTS (SELECT 1 FROM public.perfiles p WHERE p.id = (SELECT auth.uid()) AND p.rol IN ('asesor','admin','gerente')));

-- ============================================================
-- INSERT: 30 AGENCIAS
-- ============================================================
INSERT INTO public.agencias (codigo,nombre,region,departamento,provincia,distrito,direccion,jefe_agencia) VALUES
('AG-001','Agencia Huancayo Centro','Centro','Junin','Huancayo','Huancayo','Jr. Real 423','Lic. Rosa Meza Quispe'),
('AG-002','Agencia El Tambo','Centro','Junin','Huancayo','El Tambo','Av. Leoncio Prado 892','Lic. Marco Sulca Vera'),
('AG-003','Agencia Chilca','Centro','Junin','Huancayo','Chilca','Jr. Loreto 215','Lic. Ana Flores Poma'),
('AG-004','Agencia Huancavelica','Centro','Huancavelica','Huancavelica','Huancavelica','Jr. Virrey Toledo 301','Lic. Pedro Asto Leon'),
('AG-005','Agencia Tarma','Centro','Junin','Tarma','Tarma','Jr. Lima 145','Lic. Milagros Ore Cruz'),
('AG-006','Agencia La Merced','Centro','Junin','Chanchamayo','La Merced','Jr. Tarma 78','Lic. Juan Palian Rojas'),
('AG-007','Agencia Cerro de Pasco','Centro','Pasco','Pasco','Chaupimarca','Jr. Bolivar 512','Lic. Silvia Huaman Tello'),
('AG-008','Agencia Cusco Centro','Sur','Cusco','Cusco','Cusco','Av. El Sol 301','Lic. Jorge Quispe Mamani'),
('AG-009','Agencia San Sebastian','Sur','Cusco','Cusco','San Sebastian','Av. De La Cultura 1200','Lic. Carmen Huallpa Ttito'),
('AG-010','Agencia Puno Centro','Sur','Puno','Puno','Puno','Jr. Lima 438','Lic. Dante Coaquira Apaza'),
('AG-011','Agencia Juliaca','Sur','Puno','San Roman','Juliaca','Av. Circunvalacion 789','Lic. Gladys Ticona Mamani'),
('AG-012','Agencia Arequipa Centro','Sur','Arequipa','Arequipa','Arequipa','Av. Goyeneche 412','Lic. Mario Ccallo Zegarra'),
('AG-013','Agencia Ayacucho','Sur','Ayacucho','Huamanga','Ayacucho','Jr. 28 de Julio 178','Lic. Rosa Cochachin Salas'),
('AG-014','Agencia Andahuaylillas','Sur','Cusco','Quispicanchi','Andahuaylillas','Jr. Principal 45','Lic. Hugo Ttito Lozano'),
('AG-015','Agencia Trujillo Centro','Norte','La Libertad','Trujillo','Trujillo','Jr. Pizarro 608','Lic. Felix Quiroz Juarez'),
('AG-016','Agencia Chiclayo','Norte','Lambayeque','Chiclayo','Chiclayo','Av. Balta 340','Lic. Claudia Mejia Chunga'),
('AG-017','Agencia Piura Centro','Norte','Piura','Piura','Piura','Av. Loreto 567','Lic. Luis Vasquez Rios'),
('AG-018','Agencia Cajamarca','Norte','Cajamarca','Cajamarca','Cajamarca','Jr. Del Comercio 124','Lic. Juana Condori Llanos'),
('AG-019','Agencia Huaraz','Norte','Ancash','Huaraz','Huaraz','Jr. Sucre 890','Lic. Raul Poma Asto'),
('AG-020','Agencia Chimbote','Norte','Ancash','Santa','Chimbote','Av. Jose Pardo 315','Lic. Sandra Cochachin Vera'),
('AG-021','Agencia Lima Centro','Lima','Lima','Lima','Lima','Jr. de la Union 789','Lic. Roberto Vasquez Torres'),
('AG-022','Agencia Ate Vitarte','Lima','Lima','Lima','Ate','Av. Nicolas Ayllon 2340','Lic. Mirtha Lozano Ramos'),
('AG-023','Agencia San Juan de Lurigancho','Lima','Lima','Lima','San Juan de Lurigancho','Av. Gran Chimu 890','Lic. Carlos Salas More'),
('AG-024','Agencia Villa El Salvador','Lima','Lima','Lima','Villa El Salvador','Av. Pastor Sevilla 567','Lic. Ana Palomino Cuba'),
('AG-025','Agencia Callao','Lima','Lima','Callao','Callao','Av. Saenz Pena 345','Lic. Victor Quiroz Perez'),
('AG-026','Agencia Iquitos Centro','Oriente','Loreto','Maynas','Iquitos','Jr. Putumayo 134','Lic. Pamela Rengifo Grandez'),
('AG-027','Agencia Pucallpa','Oriente','Ucayali','Coronel Portillo','Calleria','Jr. Inmaculada 267','Lic. Andres Castro Reyes'),
('AG-028','Agencia Tarapoto','Oriente','San Martin','San Martin','Tarapoto','Jr. Shapaja 456','Lic. Lisbeth Silva Morales'),
('AG-029','Agencia Huanuco','Oriente','Huanuco','Huanuco','Huanuco','Jr. General Prado 789','Lic. Martin Quispe Mamani'),
('AG-030','Agencia Tingo Maria','Oriente','Huanuco','Leoncio Prado','Rupa Rupa','Av. Raymondi 123','Lic. Gina Apaza Pimentel')
ON CONFLICT (codigo) DO NOTHING;

-- ============================================================
-- INSERT: 360 ASESORES
-- ============================================================
DO $$
DECLARE
  ag RECORD; pos INT; nivel TEXT; cartera INT; meta_c INT; meta_m NUMERIC;
  cod_as TEXT; nom TEXT; ape TEXT; seed INT;
  nombres_m  TEXT[] := ARRAY['Carlos','Juan','Luis','Pedro','Marco','Roberto','Diego','Andres','Miguel','Fernando','Raul','Cesar','Ivan','Hector','Edwin','Walter','Alex','Henry','Kevin','Bryan','Daniel','David','Oscar','Eduardo'];
  nombres_f  TEXT[] := ARRAY['Maria','Ana','Rosa','Carmen','Silvia','Patricia','Sandra','Monica','Diana','Milagros','Luz','Lidia','Noemi','Giovanna','Wendy','Cinthia','Paola','Gisela','Sonia','Elena','Flor','Judith','Kelly','Leslie'];
  apellidos1 TEXT[] := ARRAY['Quispe','Mamani','Huaman','Flores','Garcia','Lopez','Torres','Ramirez','Sulca','Palian','Ore','Coaquira','Ccallo','Apaza','Ttito','Ticona','Zegarra','Salas','Lozano','Quiroz','Mejia','Cochachin','Vasquez','Poma'];
  apellidos2 TEXT[] := ARRAY['Cruz','Vera','Leon','Rojas','Tello','Vega','Torres','Diaz','Ramos','More','Palomino','Huanca','Cuba','Ramirez','Flores','Perez','Rengifo','Grandez','Castro','Reyes','Silva','Morales','Quispe','Mamani'];
  niveles TEXT[] := ARRAY['Senior II','Senior II','Senior I','Senior I','Senior I','Junior II','Junior II','Junior II','Junior II','Junior I','Junior I','Junior I'];
BEGIN
  FOR ag IN SELECT id, codigo FROM public.agencias ORDER BY id LOOP
    FOR pos IN 1..12 LOOP
      nivel:=niveles[pos]; seed:=ag.id*100+pos;
      cartera:=CASE nivel WHEN 'Senior II' THEN 220+(seed%60) WHEN 'Senior I' THEN 160+(seed%40) WHEN 'Junior II' THEN 100+(seed%30) ELSE 60+(seed%25) END;
      meta_c:=CASE nivel WHEN 'Senior II' THEN 18+(seed%8) WHEN 'Senior I' THEN 12+(seed%6) WHEN 'Junior II' THEN 8+(seed%4) ELSE 5+(seed%3) END;
      meta_m:=CASE nivel WHEN 'Senior II' THEN (50000+seed%30000)::NUMERIC WHEN 'Senior I' THEN (30000+seed%20000)::NUMERIC WHEN 'Junior II' THEN (18000+seed%12000)::NUMERIC ELSE (10000+seed%8000)::NUMERIC END;
      cod_as:=ag.codigo||'-'||LPAD(pos::TEXT,2,'0');
      IF seed%2=0 THEN nom:=nombres_m[((seed*3+1)%array_length(nombres_m,1))+1];
      ELSE nom:=nombres_f[((seed*5+2)%array_length(nombres_f,1))+1]; END IF;
      ape:=apellidos1[((seed*7+3)%array_length(apellidos1,1))+1]||' '||apellidos2[((seed*11+5)%array_length(apellidos2,1))+1];
      INSERT INTO public.asesores_negocio(codigo,id_agencia,nombres,apellidos,dni,email,telefono,nivel,cartera_clientes_promedio,meta_creditos_mes,meta_monto_mes,zona_asignada,activo,fecha_ingreso)
      VALUES(cod_as,ag.id,nom,ape,LPAD((40000000+seed)::TEXT,8,'0'),LOWER(LEFT(nom,3))||'.'||LOWER(SPLIT_PART(ape,' ',1))||'@cmac.pe','9'||LPAD(((seed*13+1000000)%10000000)::TEXT,8,'0'),nivel,cartera,meta_c,meta_m,'Zona-'||ag.codigo||'-'||LPAD(pos::TEXT,2,'0'),TRUE,CURRENT_DATE-(CASE nivel WHEN 'Senior II' THEN 730+(pos*30) WHEN 'Senior I' THEN 365+(pos*20) WHEN 'Junior II' THEN 180+(pos*15) ELSE 60+(pos*10) END))
      ON CONFLICT (codigo) DO NOTHING;
    END LOOP;
  END LOOP;
END $$;

-- ============================================================
-- FUNCIONES DE SCORING
-- ============================================================
CREATE OR REPLACE FUNCTION public.calcular_features_scoring(p_user_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_saldo_promedio NUMERIC; v_saldo_minimo NUMERIC; v_meses_saldo_positivo SMALLINT;
  v_ingreso_promedio NUMERIC; v_meses_con_abono SMALLINT; v_volatilidad NUMERIC;
  v_ratio_ahorro NUMERIC; v_meses_activos SMALLINT; v_antiguedad_meses INT;
  v_periodos SMALLINT; v_edad SMALLINT; v_entidades_sbs SMALLINT;
BEGIN
  INSERT INTO public.movimientos_mensuales(user_id,cuenta_id,periodo,abonos_mes,cargos_mes,saldo_fin_mes,num_transacciones)
  SELECT t.user_id,t.cuenta_id,TO_CHAR(t.fecha,'YYYY-MM'),
    SUM(CASE WHEN t.tipo='credito' THEN t.monto ELSE 0 END),
    SUM(CASE WHEN t.tipo='debito'  THEN t.monto ELSE 0 END),
    (SELECT c.saldo FROM public.cuentas c WHERE c.id=t.cuenta_id),COUNT(*)
  FROM public.transacciones t WHERE t.user_id=p_user_id AND t.fecha>=NOW()-INTERVAL '12 months'
  GROUP BY t.user_id,t.cuenta_id,TO_CHAR(t.fecha,'YYYY-MM')
  ON CONFLICT(user_id,cuenta_id,periodo) DO UPDATE SET
    abonos_mes=EXCLUDED.abonos_mes,cargos_mes=EXCLUDED.cargos_mes,
    saldo_fin_mes=EXCLUDED.saldo_fin_mes,num_transacciones=EXCLUDED.num_transacciones;
  SELECT COALESCE(AVG(saldo_fin_mes),0),COALESCE(MIN(saldo_fin_mes),0),
    COALESCE(COUNT(*) FILTER(WHERE saldo_fin_mes>0),0)::SMALLINT,
    COALESCE(AVG(abonos_mes),0),COALESCE(COUNT(*) FILTER(WHERE abonos_mes>0),0)::SMALLINT,
    COALESCE(STDDEV(abonos_mes),0),
    COALESCE(AVG(CASE WHEN abonos_mes>0 THEN(abonos_mes-cargos_mes)/abonos_mes ELSE 0 END),0),
    COALESCE(COUNT(*) FILTER(WHERE num_transacciones>0),0)::SMALLINT,
    COALESCE(COUNT(DISTINCT periodo),0)::SMALLINT
  INTO v_saldo_promedio,v_saldo_minimo,v_meses_saldo_positivo,v_ingreso_promedio,
    v_meses_con_abono,v_volatilidad,v_ratio_ahorro,v_meses_activos,v_periodos
  FROM public.movimientos_mensuales WHERE user_id=p_user_id;
  SELECT COALESCE(EXTRACT(YEAR FROM AGE(NOW(),MIN(created_at)))*12+EXTRACT(MONTH FROM AGE(NOW(),MIN(created_at))),0)::INT
  INTO v_antiguedad_meses FROM public.cuentas WHERE user_id=p_user_id;
  SELECT COALESCE(pc.edad,0)::SMALLINT,COALESCE(pc.num_entidades_sbs,0)::SMALLINT
  INTO v_edad,v_entidades_sbs FROM public.perfiles_clientes pc WHERE pc.user_id=p_user_id;
  INSERT INTO public.features_scoring(user_id,saldo_promedio,saldo_minimo,meses_saldo_positivo,ingreso_promedio,meses_con_abono,volatilidad_ingresos,ratio_ahorro_neto,depositos_recurrentes,meses_activos,antiguedad_cuenta_meses,edad,num_entidades_sbs,cuota_max_estimada,monto_max_por_ingreso,periodos_analizados)
  VALUES(p_user_id,v_saldo_promedio,v_saldo_minimo,v_meses_saldo_positivo,v_ingreso_promedio,v_meses_con_abono,v_volatilidad,v_ratio_ahorro,v_meses_con_abono,v_meses_activos,COALESCE(v_antiguedad_meses,0),COALESCE(v_edad,0),COALESCE(v_entidades_sbs,0),v_ingreso_promedio*0.30,v_ingreso_promedio*2.0,v_periodos)
  ON CONFLICT(user_id) DO UPDATE SET saldo_promedio=EXCLUDED.saldo_promedio,saldo_minimo=EXCLUDED.saldo_minimo,meses_saldo_positivo=EXCLUDED.meses_saldo_positivo,ingreso_promedio=EXCLUDED.ingreso_promedio,meses_con_abono=EXCLUDED.meses_con_abono,volatilidad_ingresos=EXCLUDED.volatilidad_ingresos,ratio_ahorro_neto=EXCLUDED.ratio_ahorro_neto,depositos_recurrentes=EXCLUDED.depositos_recurrentes,meses_activos=EXCLUDED.meses_activos,antiguedad_cuenta_meses=EXCLUDED.antiguedad_cuenta_meses,edad=EXCLUDED.edad,num_entidades_sbs=EXCLUDED.num_entidades_sbs,cuota_max_estimada=EXCLUDED.cuota_max_estimada,monto_max_por_ingreso=EXCLUDED.monto_max_por_ingreso,periodos_analizados=EXCLUDED.periodos_analizados,updated_at=now();
END;$$;

CREATE OR REPLACE FUNCTION public.calcular_score_transaccional(p_user_id UUID)
RETURNS TABLE(score_transaccional INT,segmento_preliminar TEXT,monto_hipotesis NUMERIC)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  f public.features_scoring%ROWTYPE;
  v_pts_saldo SMALLINT:=0; v_pts_regular SMALLINT:=0; v_pts_discipl SMALLINT:=0;
  v_pts_vinculo SMALLINT:=0; v_pts_riesgo SMALLINT:=0;
  v_score_total SMALLINT; v_segmento TEXT; v_monto_hip NUMERIC;
BEGIN
  SELECT * INTO f FROM public.features_scoring WHERE user_id=p_user_id;
  v_pts_saldo:=CASE WHEN f.saldo_promedio>=5000 THEN 200 WHEN f.saldo_promedio>=2000 THEN 160 WHEN f.saldo_promedio>=1000 THEN 120 WHEN f.saldo_promedio>=500 THEN 80 WHEN f.saldo_promedio>=200 THEN 40 ELSE 0 END;
  v_pts_regular:=CASE WHEN f.meses_con_abono>=11 THEN 160 WHEN f.meses_con_abono>=9 THEN 128 WHEN f.meses_con_abono>=7 THEN 96 WHEN f.meses_con_abono>=5 THEN 64 ELSE 24 END;
  v_pts_discipl:=CASE WHEN f.ratio_ahorro_neto>=0.30 THEN 160 WHEN f.ratio_ahorro_neto>=0.20 THEN 120 WHEN f.ratio_ahorro_neto>=0.10 THEN 80 WHEN f.ratio_ahorro_neto>=0.01 THEN 40 ELSE 0 END;
  v_pts_vinculo:=CASE WHEN f.antiguedad_cuenta_meses>=36 THEN 160 WHEN f.antiguedad_cuenta_meses>=24 THEN 120 WHEN f.antiguedad_cuenta_meses>=12 THEN 80 WHEN f.antiguedad_cuenta_meses>=6 THEN 40 ELSE 0 END;
  v_pts_riesgo:=CASE WHEN COALESCE(f.num_entidades_sbs,0)=0 THEN 120 WHEN COALESCE(f.num_entidades_sbs,0)=1 THEN 90 WHEN COALESCE(f.num_entidades_sbs,0)<=3 THEN 48 ELSE 12 END;
  v_score_total:=v_pts_saldo+v_pts_regular+v_pts_discipl+v_pts_vinculo+v_pts_riesgo;
  v_segmento:=CASE WHEN v_score_total>=600 THEN 'PREMIER' WHEN v_score_total>=440 THEN 'ESTANDAR' WHEN v_score_total>=280 THEN 'BASICO' ELSE 'NO_APLICA' END;
  v_monto_hip:=CASE WHEN v_segmento='PREMIER' THEN LEAST(COALESCE(f.monto_max_por_ingreso,0),5000) WHEN v_segmento='ESTANDAR' THEN LEAST(COALESCE(f.monto_max_por_ingreso,0),2500) WHEN v_segmento='BASICO' THEN LEAST(COALESCE(f.monto_max_por_ingreso,0),1000) ELSE 0 END;
  INSERT INTO public.scores_transaccionales(user_id,pts_saldo,pts_regularidad,pts_disciplina,pts_vinculo,pts_riesgo,monto_hipotesis,ingreso_promedio_ref,cuota_max_ref)
  VALUES(p_user_id,v_pts_saldo,v_pts_regular,v_pts_discipl,v_pts_vinculo,v_pts_riesgo,v_monto_hip,COALESCE(f.ingreso_promedio,0),COALESCE(f.cuota_max_estimada,0))
  ON CONFLICT(user_id) DO UPDATE SET pts_saldo=EXCLUDED.pts_saldo,pts_regularidad=EXCLUDED.pts_regularidad,pts_disciplina=EXCLUDED.pts_disciplina,pts_vinculo=EXCLUDED.pts_vinculo,pts_riesgo=EXCLUDED.pts_riesgo,monto_hipotesis=EXCLUDED.monto_hipotesis,ingreso_promedio_ref=EXCLUDED.ingreso_promedio_ref,cuota_max_ref=EXCLUDED.cuota_max_ref,updated_at=now();
  RETURN QUERY SELECT v_score_total::INT,v_segmento,v_monto_hip;
END;$$;

CREATE OR REPLACE FUNCTION public.evaluar_credito_campo(p_user_id UUID,p_monto_pedido NUMERIC,p_plazo_meses INT)
RETURNS TABLE(user_id UUID,score_transaccional INT,segmento TEXT,monto_hipotesis NUMERIC,monto_pedido NUMERIC,plazo_meses INT,cuota_estimada NUMERIC,resultado TEXT,mensaje TEXT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_score INT; v_segmento TEXT; v_hipotesis NUMERIC;
  v_tem NUMERIC; v_cuota NUMERIC; v_resultado TEXT; v_mensaje TEXT; v_tasa_tea NUMERIC:=0.60;
BEGIN
  PERFORM public.calcular_features_scoring(p_user_id);
  SELECT r.score_transaccional,r.segmento_preliminar,r.monto_hipotesis INTO v_score,v_segmento,v_hipotesis
  FROM public.calcular_score_transaccional(p_user_id) r;
  v_tem:=POWER(1+v_tasa_tea,1.0/12)-1;
  v_cuota:=p_monto_pedido*v_tem/(1-POWER(1+v_tem,-p_plazo_meses));
  v_resultado:=CASE WHEN v_segmento='NO_APLICA' THEN 'RECHAZADO' WHEN p_monto_pedido>v_hipotesis*1.20 THEN 'EXCEDE_TECHO' WHEN p_monto_pedido<=v_hipotesis THEN 'APROBADO_PROVISIONAL' ELSE 'REVISAR_COMITE' END;
  v_mensaje:=CASE v_resultado WHEN 'RECHAZADO' THEN 'No alcanza el puntaje minimo.' WHEN 'EXCEDE_TECHO' THEN 'Monto supera >20% la hipotesis del modelo.' WHEN 'APROBADO_PROVISIONAL' THEN 'Monto dentro del rango. Procede visita de campo.' ELSE 'Elevar a comite de agencia.' END;
  RETURN QUERY SELECT p_user_id,v_score,v_segmento,v_hipotesis,p_monto_pedido,p_plazo_meses,ROUND(v_cuota,2),v_resultado,v_mensaje;
END;$$;

-- ============================================================
-- VISTAS POWER BI (con security_invoker para evitar warnings)
-- ============================================================
CREATE VIEW public.vw_pbi_resumen_clientes
WITH (security_invoker = true) AS
SELECT u.id AS user_id,u.email,u.nombre||' '||u.apellido AS nombre_completo,u.created_at AS fecha_registro,
  COUNT(DISTINCT c.id) AS num_cuentas,COALESCE(SUM(c.saldo),0) AS saldo_total_pen,
  COUNT(DISTINCT t.id) AS num_transacciones,
  COALESCE(SUM(t.monto) FILTER(WHERE t.tipo='credito'),0) AS total_abonos,
  COALESCE(SUM(t.monto) FILTER(WHERE t.tipo='debito'),0)  AS total_cargos,
  MAX(t.fecha) AS ultima_transaccion,COUNT(DISTINCT p.id) AS num_pagos,
  COALESCE(SUM(p.monto),0) AS total_pagado_servicios,
  COUNT(DISTINCT sp.id) AS num_solicitudes,
  COUNT(DISTINCT sp.id) FILTER(WHERE sp.estado='aprobado') AS prestamos_aprobados,
  COALESCE(SUM(sp.monto) FILTER(WHERE sp.estado IN('aprobado','desembolsado')),0) AS monto_prestado_total,
  COALESCE(MAX(ca.saldo),0) AS saldo_ahorro,COALESCE(MAX(ca.meta_ahorro),0) AS meta_ahorro,
  ROUND(COALESCE(MAX(ca.saldo),0)/NULLIF(COALESCE(MAX(ca.meta_ahorro),0),0)*100,1) AS avance_meta_pct
FROM public.perfiles u
LEFT JOIN public.cuentas c               ON u.id=c.user_id AND c.estado='activa'
LEFT JOIN public.transacciones t         ON u.id=t.user_id
LEFT JOIN public.pagos p                 ON u.id=p.user_id AND p.estado='completado'
LEFT JOIN public.solicitudes_prestamo sp ON u.id=sp.user_id
LEFT JOIN public.cuentas_ahorro ca       ON u.id=ca.user_id AND ca.activa=TRUE
WHERE u.rol='cliente'
GROUP BY u.id,u.email,u.nombre,u.apellido,u.created_at;

CREATE VIEW public.vw_pbi_transacciones
WITH (security_invoker = true) AS
SELECT t.id,t.fecha,DATE_TRUNC('month',t.fecha)::DATE AS mes,DATE_TRUNC('week',t.fecha)::DATE AS semana,
  t.tipo,t.descripcion,t.monto,t.canal,c.tipo AS tipo_cuenta,c.moneda,
  p.nombre||' '||p.apellido AS cliente,p.email
FROM public.transacciones t
JOIN public.perfiles p ON t.user_id=p.id
LEFT JOIN public.cuentas c ON t.cuenta_id=c.id;

CREATE VIEW public.vw_pbi_agencias
WITH (security_invoker = true) AS
SELECT ag.id,ag.codigo,ag.nombre,ag.region,ag.departamento,ag.provincia,ag.distrito,ag.jefe_agencia,
  COUNT(an.id) AS total_asesores,
  COUNT(an.id) FILTER(WHERE an.nivel='Senior II') AS senior_ii,
  COUNT(an.id) FILTER(WHERE an.nivel='Senior I')  AS senior_i,
  COUNT(an.id) FILTER(WHERE an.nivel='Junior II') AS junior_ii,
  COUNT(an.id) FILTER(WHERE an.nivel='Junior I')  AS junior_i,
  COALESCE(SUM(an.cartera_clientes_promedio),0) AS cartera_total,
  COALESCE(SUM(an.meta_creditos_mes),0) AS meta_creditos_agencia,
  COALESCE(SUM(an.meta_monto_mes),0) AS meta_monto_agencia
FROM public.agencias ag
LEFT JOIN public.asesores_negocio an ON ag.id=an.id_agencia AND an.activo=TRUE
GROUP BY ag.id,ag.codigo,ag.nombre,ag.region,ag.departamento,ag.provincia,ag.distrito,ag.jefe_agencia;

CREATE VIEW public.vw_pbi_asesores
WITH (security_invoker = true) AS
SELECT an.id,an.codigo,an.nombres||' '||an.apellidos AS nombre_completo,an.nivel,
  an.cartera_clientes_promedio,an.meta_creditos_mes,an.meta_monto_mes,an.zona_asignada,an.fecha_ingreso,
  ag.codigo AS codigo_agencia,ag.nombre AS agencia,ag.region,ag.departamento,ag.provincia,ag.jefe_agencia
FROM public.asesores_negocio an
JOIN public.agencias ag ON an.id_agencia=ag.id
WHERE an.activo=TRUE;

-- ============================================================
-- VERIFICACION FINAL
-- ============================================================
SELECT 'perfiles'          AS tabla, COUNT(*) AS total FROM public.perfiles          UNION ALL
SELECT 'cuentas',                    COUNT(*)          FROM public.cuentas           UNION ALL
SELECT 'agencias',                   COUNT(*)          FROM public.agencias          UNION ALL
SELECT 'asesores_negocio',           COUNT(*)          FROM public.asesores_negocio  UNION ALL
SELECT 'transacciones',              COUNT(*)          FROM public.transacciones      UNION ALL
SELECT 'solicitudes_prestamo',       COUNT(*)          FROM public.solicitudes_prestamo;

-- ============================================================
-- FIN · CMAC Arequipa v4.0 · Supabase · Todo en uno
-- ============================================================
