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