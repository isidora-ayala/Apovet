-- APOVET - SAMUEL: Procedimientos, funciones, package 
--(público y privado), cursores con parámetros, loops anidados,
--  RECORD, VARRAY, excepciones y MERGE.
--------------------------------------------------------------------------
-- admin    | Apovet.2026       
-- recepcion| Recepcion.2026 (respaldo)
-- piturra  | Vet.2026       
SET SERVEROUTPUT ON SIZE UNLIMITED;
-- =====================================================================
-- REVISAR SI SE DESBLOQUEO EL USUARIO (eft_objetos;CTRL+G = 220)
SELECT username, intentos_fallidos, bloqueado, fecha_bloqueo FROM Usuarios;


--EJEMPLO DE USUARIO QUE NO EXISTE:
BEGIN
  pkg_procesos_apovet.prc_desbloquear_usuario('piturra1');
END;
/
-- =====================================================================

--PARTE 2: PACKAGE: PÚBLICO Y PRIVADO
-- Lista de lo público  (eft_objetos; SPEC = 112 (especificaciones)): 
SELECT object_name AS package, procedure_name AS subprograma
  FROM user_procedures
 WHERE object_name IN ('PKG_PROCESOS_APOVET', 'PKG_GESTION_VETERINARIA')
   AND procedure_name IS NOT NULL
  ORDER BY object_name, procedure_name;
--fnc_hash, fnc_categoria y prc_registrar_intento; son privadas (BODY 138 privado)
-- =====================================================================
-- PARTE 3 eft_objetos = 233
-- 3.1. Lo que guardó el MERGE
SELECT mascota, especie, total_citas, gasto_total, medicamentos, categoria,
       TO_CHAR(fecha_proceso, 'DD/MM/YYYY HH24:MI') AS procesado
  FROM Resumen_Pacientes
 ORDER BY gasto_total DESC;
-- 3.2. Fcn sin parámetros: 
SELECT pkg_procesos_apovet.fnc_total_pacientes_frecuentes AS frecuentes FROM dual;
-- =====================================================================

-- PARTE 4. (CURSOS EXPLICITO)
-- 4.1. Reporte con umbral 50 
-- package.sql= 75 (reporte)
BEGIN
  pkg_gestion_veterinaria.prc_generar_reporte_stock_critico(50);
END;
/
-- 4.2. Reponer 0: el error salta ANTES del UPDATE
--eft_objetos.sql = 376 (reponer)
BEGIN
  pkg_procesos_apovet.prc_reponer_stock(1, 0); --de ser mayor a 0
END;
/
-- =====================================================================

-- PARTE 5. FACTURAS 
--5.1. Total guardado vs total calculado
SELECT id_factura, total,
       pkg_gestion_veterinaria.fnc_calcular_total_factura(id_factura) AS total_calculado
  FROM Facturas
 ORDER BY id_factura;
--5.2. Reutilización: la misma función que usa la app, desde SQL
SELECT m.nombre, pkg_procesos_apovet.fnc_gasto_mascota(m.id_mascota) AS gasto
  FROM Mascotas m
 ORDER BY gasto DESC
 FETCH FIRST 5 ROWS ONLY;



