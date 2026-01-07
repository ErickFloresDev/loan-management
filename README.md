https://script.google.com/macros/s/AKfycbyEijsiJmrLt2PL82huc1_njO2MxHsbZyA4qnjfjOF3eScmp8Q6DE1EXd-V8oNhi7fp/exec

---------------------------------------------------------------
INSTALACIONES
---------------------------------------------------------------
npm install swr

BONUS: Forzar recarga manual (cuando agregues un cliente)
import { mutate } from "swr"

mutate(`${process.env.NEXT_PUBLIC_API_APPSCRIPT}?ruta=api/v1/client`)


---------------------------------------------------------------
NOTAS
---------------------------------------------------------------
?ruta=api/v1/client/create
?ruta=api/v1/micro/create
?ruta=api/v1/micro-rule/create
?ruta=api/v1/simple/create
?ruta=api/v1/collateral/create