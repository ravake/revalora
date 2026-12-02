// Contenido educativo de REVALORA.
// Todo es información general orientativa: lo que se afirme sobre una prenda
// concreta debe venir del tejido, del proveedor o de ensayos de ese lote.

// Propiedades que se explican dentro de las fichas (aprender mientras se explora)
const glossary={
 absorcion:{name:"Absorción de humedad",what:"Cuánta agua o sudor puede retener la fibra. Influye en la sensación de frescor o de humedad sobre la piel.",varies:"Las fibras celulósicas (algodón, lino, lyocell) suelen absorber más que el poliéster, pero las mezclas y los acabados hidrófugos lo cambian.",ask:"Composición exacta y acabados aplicados al tejido."},
 transpirabilidad:{name:"Transpirabilidad",what:"Facilidad con que el aire y el vapor del cuerpo atraviesan el tejido.",varies:"Depende más de la construcción (densidad, gramaje, recubrimientos o membranas) que de la fibra sola.",ask:"Para prendas técnicas, ensayos de permeabilidad al aire o de resistencia al vapor de agua (RET)."},
 abrasion:{name:"Resistencia a la abrasión",what:"Cuánto aguanta el tejido el roce antes de desgastarse o romperse.",varies:"Cambia con el hilado, la torsión, el ligamento y la mezcla de fibras. Dos tejidos de la misma fibra pueden durar muy distinto.",ask:"Resultado de un ensayo de abrasión (por ejemplo, ciclos Martindale) para ese tejido."},
 estabilidad:{name:"Estabilidad dimensional",what:"Si la prenda mantiene sus medidas después de lavarse.",varies:"Depende de la fibra, la tensión del tejido y acabados como el sanforizado o el prelavado.",ask:"Porcentaje de encogimiento tras lavado según el ensayo que use el proveedor."},
 pilling:{name:"Formación de pilling",what:"Aparición de pequeñas bolitas en la superficie por el roce.",varies:"Es más frecuente con fibras cortas y en algunas mezclas; el acabado y la torsión del hilo la reducen o la aumentan.",ask:"Resultado de un ensayo de pilling para ese tejido."},
 solidez:{name:"Solidez del color",what:"Cuánto resiste el color al lavado, la luz, el roce o el sudor.",varies:"Depende del tipo de tinte, del proceso de teñido y del acabado, no de la fibra por sí sola.",ask:"Grados de solidez del color al lavado, a la luz y al frote."},
 fibrilacion:{name:"Fibrilación",what:"Separación de microfibras en la superficie que da un aspecto aterciopelado o gastado.",varies:"Se controla con el acabado y con el cuidado de la prenda.",ask:"Acabado aplicado e instrucciones de lavado probadas."}
};

// Biblioteca de materiales (etapa Explorar / Contrastar)
// composition y properties: información general de la fibra
// varies: lo que cambia según el tejido, el acabado o el proveedor
// ask: lo que conviene pedir al proveedor antes de afirmar algo sobre la prenda
const data={
 linen:{name:"Lino",type:"Fibra natural vegetal",swatch:"linen",composition:"Celulosa obtenida del tallo de la planta de lino.",properties:["Buena resistencia a la tracción en seco","Absorbe humedad","Sensación fresca","Tiende a arrugarse"],use:"Camisas, pantalones y vestidos de clima cálido.",varies:"La caída, las arrugas y la resistencia dependen del grosor del hilo, el ligamento, el gramaje y acabados como el lavado enzimático.",ask:["Composición exacta y si hay mezcla","Gramaje (g/m²) y ligamento","Encogimiento tras lavado","País de cultivo y de hilatura"],terms:["absorcion","estabilidad","abrasion"]},
 cotton:{name:"Algodón",type:"Fibra natural vegetal",swatch:"cotton",composition:"Celulosa de la fibra que rodea la semilla del algodonero.",properties:["Absorbe humedad","Suave al tacto","Resistencia variable según calidad y construcción","Puede encoger y arrugarse"],use:"Poleras, camisas, pantalones y ropa interior.",varies:"La longitud de la fibra, el tipo de hilado (cardado o peinado), el tejido y los acabados cambian la suavidad, la resistencia y el pilling.",ask:["Origen del algodón y estándar de cultivo que declare","Encogimiento y solidez del color","Tintes y acabados aplicados","Dónde se hiló, tejió y tiñó"],terms:["absorcion","estabilidad","pilling","solidez"]},
 recycledCotton:{name:"Algodón reciclado",type:"Fibra recuperada",swatch:"recycled",composition:"Fibras de algodón recuperadas de residuos textiles previos o posteriores al consumo; suele mezclarse con otras fibras.",properties:["Conserva varias cualidades del algodón","Fibra más corta según el proceso","Absorbe humedad"],use:"Poleras, polerones, denim y accesorios.",varies:"El reciclado mecánico acorta la fibra; por eso se mezcla con fibra virgen o sintética. El porcentaje reciclado y la mezcla cambian la resistencia y el tacto.",ask:["Porcentaje reciclado y tipo de residuo de origen","Composición completa de la mezcla","Ensayos de resistencia y pilling","Documento que respalde el contenido reciclado"],terms:["abrasion","pilling"]},
 polyester:{name:"Poliéster",type:"Fibra sintética",swatch:"poly",composition:"Generalmente PET, un polímero derivado del petróleo.",properties:["Buena resistencia a la abrasión","Absorbe poca humedad y seca rápido","Mantiene sus medidas","Puede liberar microfibras al lavarse"],use:"Ropa deportiva, forros, chaquetas y prendas de trabajo.",varies:"El grosor del filamento, la texturización, el tejido y acabados como los hidrófugos definen el tacto, la transpirabilidad y el desempeño.",ask:["Acabados químicos aplicados","Ensayos de abrasión y pilling","Datos sobre liberación de microfibras, si existen","Dónde se fabricó el hilo y dónde se tiñó"],terms:["transpirabilidad","abrasion","pilling"]},
 rpoly:{name:"Poliéster reciclado",type:"Fibra sintética recuperada",swatch:"rpoly",composition:"Habitualmente PET reciclado de botellas o de residuos textiles; el origen y el porcentaje deben confirmarse.",properties:["Desempeño cercano al poliéster virgen","Seca rápido","Puede liberar microfibras al lavarse"],use:"Ropa deportiva, chaquetas, forros y rellenos.",varies:"El origen del material reciclado (botellas o textiles), el proceso y la mezcla influyen en el desempeño y en lo que se puede afirmar sobre la prenda.",ask:["Porcentaje reciclado y fuente de la materia prima","Documento o certificación que respalde el contenido reciclado","Aditivos y acabados","Opciones reales de reciclaje al final de su vida"],terms:["transpirabilidad","abrasion"]},
 lyocell:{name:"Lyocell",type:"Fibra celulósica regenerada",swatch:"lyocell",composition:"Celulosa de pulpa de madera disuelta y regenerada mediante un proceso industrial.",properties:["Suave y con buena caída","Absorbe humedad","Puede fibrilar","Requiere cuidados específicos"],use:"Camisas, vestidos, pantalones fluidos y denim liviano.",varies:"El tacto y la caída cambian mucho con el gramaje y el acabado; la fibrilación depende del tratamiento y del lavado.",ask:["Fabricante de la fibra y origen de la madera","Recuperación de solventes que declare el fabricante","Acabados aplicados","Instrucciones de cuidado probadas"],terms:["absorcion","fibrilacion"]}
};

// Etapas de la cadena de una prenda (etapa Contrastar y etiqueta ampliada)
const chainStages=[
 {id:"fibra",name:"Origen de la fibra",ask:"Dónde se cultivó, extrajo o recuperó la materia prima."},
 {id:"proceso",name:"Procesamiento e hilatura",ask:"Dónde y cómo se convirtió la fibra en hilo."},
 {id:"tejido",name:"Tejido",ask:"Quién fabricó la tela y con qué construcción."},
 {id:"tenido",name:"Teñido y acabado",ask:"Qué tintes y acabados se aplicaron, y dónde."},
 {id:"confeccion",name:"Confección",ask:"Dónde se cortó y cosió la prenda, y en qué condiciones."},
 {id:"transporte",name:"Transporte",ask:"Qué recorrido hizo el material hasta llegar a ti."},
 {id:"uso",name:"Uso",ask:"Cómo se comportará la prenda en el uso real previsto."},
 {id:"cuidado",name:"Cuidado",ask:"Cómo lavarla y mantenerla; qué ensayo respalda esas instrucciones."},
 {id:"fin",name:"Fin de vida",ask:"Si se puede reparar, reutilizar o reciclar, y dónde."}
];

// Ejemplo completo para el botón "Ver un ejemplo" (datos ficticios)
const DEMO={
 date:"2026-12-01",
 initial:"A",
 materials:["cotton","rpoly","polyester"],
 openMaterial:"rpoly",
 fibers:[
  {fiber:"Poliéster reciclado",pct:"65",origin:"PET de botellas, según el proveedor",status:"declared"},
  {fiber:"Algodón",pct:"35",origin:"",status:"pending"}
 ],
 fields:{
  "g-name":"Chaqueta liviana para ciclistas urbanos",
  "g-type":"Chaqueta o abrigo",
  "g-context":"Uso cotidiano en ciudad",
  "g-function":"Proteger del viento y la llovizna, permitir pedalear y resistir lavados frecuentes",
  "req-desgaste":true,"req-comodidad":true,"req-transpira":true,"req-humedad":true,"req-mantencion":true,
  "g-budget":"Hasta $9.000 por metro de tela",
  "g-availability":"Proveedores con venta por metro en Santiago; entrega en 3 semanas",
  "g-brief":"Encargo de la marca: usar al menos un material reciclado y justificar la elección",
  "g-client":"Marca local de ropa urbana (cliente ficticio)",
  "g-designer":"Ejemplo REVALORA",
  "r-why":"Elegí el material A porque se veía más noble y pensé que una fibra natural sería más cómoda. Creo que ese criterio viene de lo que escuché durante mi formación y en tiendas: que lo natural es de mejor calidad.",
  "r-info":"Solo tuve en cuenta el precio y la palabra «natural». Di por hecho que más caro significaba más durable y que lo natural contamina menos, pero no tenía ningún dato del tejido ni del proveedor.",
  "r-left":"No pensé en que la chaqueta se usará en bicicleta, con lluvia y con el roce de la mochila en los hombros. Tampoco pensé en quién cultivó o tiñó la fibra, ni en qué pasará con la chaqueta cuando se rompa.",
  "r-doubt":"¿Una fibra natural resiste el roce y la humedad de un uso diario en bicicleta?",
  "e-learn":"Entendí que «natural» o «reciclado» describe la fibra, pero la resistencia al roce y la transpirabilidad dependen sobre todo del tejido y del acabado. Mi primera elección la hice con información que no hablaba de la prenda.",
  "c-material":"Sarga 65% poliéster reciclado y 35% algodón, con acabado repelente al agua (Textil Ejemplo, proveedor ficticio)",
  "chain-fibra-note":"Poliéster reciclado de botellas PET, según el proveedor; origen del algodón desconocido","chain-fibra-status":"declared",
  "chain-proceso-note":"","chain-proceso-status":"pending",
  "chain-tejido-note":"Tejeduría en Perú, según la ficha técnica","chain-tejido-status":"declared",
  "chain-tenido-note":"Acabado repelente al agua; el proveedor no informa qué químico usa","chain-tenido-status":"declared",
  "chain-confeccion-note":"Taller propio en Santiago","chain-confeccion-status":"verified",
  "chain-transporte-note":"Importado por el proveedor; ruta no informada","chain-transporte-status":"pending",
  "chain-uso-note":"Prototipo usado 2 semanas en bicicleta, sin desgaste visible en los hombros","chain-uso-status":"estimated",
  "chain-cuidado-note":"Lavar a 30 °C, sin suavizante, secar a la sombra","chain-cuidado-status":"estimated",
  "chain-fin-note":"Reparable con parches; la mezcla de fibras dificulta su reciclaje","chain-fin-status":"estimated",
  "q-priority":"Priorizo la resistencia al roce y a la humedad. Beneficia a quien usará la chaqueta y al cliente, que necesita una prenda durable; deja en segundo plano el costo y lo que pase al final de su vida.",
  "q-left":"El teñido y el acabado repelente: no sé qué químicos usa ni dónde se aplican. Tampoco sé cuántas microfibras libera al lavarse.",
  "q-origin":"Si supiera que el algodón viene de un cultivo con mucho riego o con malas condiciones laborales, buscaría otra mezcla o un algodón con origen declarado.",
  "q-explain":"Que la composición y la tejeduría vienen de la ficha técnica del proveedor, y que probamos el prototipo en uso real durante dos semanas.",
  "q-claim":"Que la chaqueta es «sustentable» o «ecológica». Solo puedo decir que contiene poliéster reciclado según el proveedor, sin un documento que lo verifique.",
  "q-ask":"Documento que respalde el porcentaje reciclado\nQuímico del acabado repelente\nEnsayo de abrasión del tejido\nOrigen del algodón",
  "d-material":"Sarga 65% poliéster reciclado y 35% algodón, con acabado repelente al agua",
  "d-why":"Cambié del material A a una mezcla con poliéster reciclado porque la prenda necesita resistir roce y humedad. Mantengo la duda sobre el acabado y el origen del algodón; por eso quedan como pendientes en la etiqueta.",
  "l-supplier":"Ficha técnica de Textil Ejemplo (proveedor ficticio), marzo de 2026",
  "l-certs":"El proveedor menciona 30.000 ciclos Martindale de abrasión, sin informe adjunto","l-certs-status":"declared",
  "l-care":"Lavar a 30 °C, sin suavizante, secar a la sombra","l-care-status":"estimated",
  "l-end":"Reparable con parches; la mezcla de fibras dificulta su reciclaje","l-end-status":"estimated",
  "l-pending":"Documento que respalde el porcentaje reciclado\nQuímico del acabado repelente"
 }
};

// Estados de la información
const STATUS={
 verified:{label:"Verificado",help:"Lo comprobaste con un documento, ensayo o certificado vigente que corresponde a este tejido."},
 declared:{label:"Declarado por proveedor",help:"Lo afirma el proveedor u otra fuente, pero no has podido comprobarlo."},
 estimated:{label:"Estimado",help:"Es una aproximación tuya o un dato típico de la fibra, no de este tejido."},
 pending:{label:"No disponible / pendiente",help:"Todavía no lo sabes."}
};
