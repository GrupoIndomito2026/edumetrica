"""Catálogo de EduMétrica: herramientas, campos, contenido educativo y SEO.

Cada herramienta tiene:
  group, js (archivo de fórmulas), name, title (SEO), h1, intro (metadescripción),
  fields, formula (líneas), explain (párrafos), example, expect (valor principal
  del ejemplo, comprobado por las pruebas), errors, limits, faq, related, practice.
Los valores por defecto de los campos reproducen el ejemplo resuelto.
"""

GROUPS = {
    "aritmetica": ("Aritmética", "Porcentajes, proporciones, fracciones, divisibilidad, potencias y notación científica."),
    "algebra": ("Álgebra", "Ecuaciones de primer y segundo grado y sistemas de ecuaciones lineales."),
    "geometria": ("Geometría", "Teorema de Pitágoras, áreas de figuras planas y volúmenes de cuerpos."),
    "estadistica": ("Estadística", "Medidas de centralización y de dispersión, y medias ponderadas de notas."),
    "probabilidad": ("Probabilidad y combinatoria", "Regla de Laplace, sucesos, distribución binomial, variaciones y combinaciones."),
    "trigonometria": ("Trigonometría", "Conversión de ángulos y razones trigonométricas con valores exactos."),
    "avanzadas": ("Matemáticas avanzadas", "Logaritmos, matrices y determinantes, y calculadora científica con pasos."),
}


def num(key, label, default, when=None, mode="decimal", hint=None):
    return dict(type="text", key=key, label=label, default=str(default), when=when, mode=mode, hint=hint)


def sel(key, label, options, default=None, when=None):
    return dict(type="select", key=key, label=label, options=options, default=default or options[0][0], when=when)


def area(key, label, default, when=None, hint=None):
    return dict(type="area", key=key, label=label, default=default, when=when, hint=hint)


def grid(key, label, cols, values, when=None, rowname="Ecuación"):
    return dict(type="grid", key=key, label=label, cols=cols, values=values, when=when, rowname=rowname)


def expr(key, label, default, keys):
    return dict(type="expr", key=key, label=label, default=default, keys=keys)


UNITS = [("cm", "centímetros (cm)"), ("m", "metros (m)"), ("mm", "milímetros (mm)"), ("dm", "decímetros (dm)"), ("km", "kilómetros (km)"), ("u", "unidades genéricas (u)")]


def tool(**data):
    data.setdefault("practice", False)
    data.setdefault("faq", [])
    return data


TOOLS = {
    # ------------------------------------------------------------------ Aritmética
    "porcentajes": tool(
        group="aritmetica", js="aritmetica", name="Porcentajes",
        title="Calculadora de porcentajes con explicación paso a paso",
        h1="Calculadora de porcentajes",
        intro="Calcula el tanto por ciento de una cantidad, qué porcentaje representa un número o el total a partir de una parte, con cada paso explicado.",
        fields=[
            sel("modo", "¿Qué quieres calcular?", [("parte", "El p % de una cantidad"), ("tanto", "Qué porcentaje es A de B"), ("total", "El total si A es el p %")]),
            num("p", "Porcentaje p (%)", 15, when="modo=parte|total"),
            num("n", "Cantidad", 240, when="modo=parte"),
            num("a", "Parte A", 36, when="modo=tanto|total"),
            num("b", "Total B", 240, when="modo=tanto"),
        ],
        formula=["p % de N = N × p / 100", "Porcentaje = (A / B) × 100", "Total = A × 100 / p"],
        explain=[
            "Un porcentaje es una fracción con denominador 100: el 15 % significa 15 de cada 100. Por eso, calcular el 15 % de una cantidad equivale a multiplicarla por 15/100 = 0,15.",
            "Las tres preguntas habituales usan la misma relación, parte = total × p / 100, despejando en cada caso la incógnita. La calculadora trabaja con fracciones exactas y solo redondea al mostrar los decimales periódicos.",
        ],
        example="El 15 % de 240 es 240 × 15 / 100 = 3 600 / 100 = 36. Al revés, 36 es el 15 % de 240, y si 36 es el 15 % de un total, ese total es 36 × 100 / 15 = 240.",
        expect="36",
        errors=["Dividir entre el porcentaje en lugar de entre 100: el 15 % de 240 no es 240 / 15.",
                "Confundir el total con la parte al calcular qué porcentaje representa un número.",
                "Sumar porcentajes sucesivos: subir un 10 % y después otro 10 % no equivale a subir un 20 %."],
        limits="Calcula porcentajes simples. Para variaciones sucesivas, descuentos o IVA aplicados a precios conviene encadenar cada paso por separado.",
        faq=[("¿Cómo se calcula un porcentaje de cabeza?", "Busca el 10 % dividiendo entre 10 y combínalo: el 15 % es el 10 % más la mitad del 10 %. Para 240: 24 + 12 = 36."),
             ("¿Puede un porcentaje ser mayor que 100?", "Sí. Si la parte supera al total, el porcentaje es mayor que 100 %: 300 es el 125 % de 240.")],
        related=["regla-de-tres", "fracciones", "media-ponderada"], practice=True),

    "regla-de-tres": tool(
        group="aritmetica", js="aritmetica", name="Regla de tres",
        title="Regla de tres simple directa e inversa: calculadora con pasos",
        h1="Calculadora de regla de tres simple directa e inversa",
        intro="Resuelve problemas de proporcionalidad directa e inversa con la regla de tres, con la tabla, el despeje y la comprobación de la constante.",
        fields=[
            sel("tipo", "Tipo de proporcionalidad", [("directa", "Directa: si una crece, la otra crece"), ("inversa", "Inversa: si una crece, la otra decrece")]),
            num("a", "Valor A (primera magnitud)", 3),
            num("b", "Valor B que corresponde a A", "4,5"),
            num("c", "Valor C (primera magnitud)", 7),
        ],
        formula=["Directa: A / B = C / x  →  x = B × C / A", "Inversa: A × B = C × x  →  x = A × B / C"],
        explain=[
            "Dos magnitudes son directamente proporcionales si al multiplicar una por un número la otra queda multiplicada por el mismo número; entonces su cociente es constante. Son inversamente proporcionales si al multiplicar una la otra queda dividida; entonces su producto es constante.",
            "Antes de calcular, pregúntate: si aumenta la primera magnitud, ¿aumenta o disminuye la segunda? Así eliges el tipo de regla de tres.",
        ],
        example="Si 3 kg de manzanas cuestan 4,50 €, 7 kg cuestan 4,5 × 7 / 3 = 10,50 € (proporcionalidad directa). Si 4 personas tardan 6 días en un trabajo, 3 personas tardan 4 × 6 / 3 = 8 días (proporcionalidad inversa).",
        expect="10,5",
        errors=["Usar la regla directa en una situación inversa, como trabajadores y días.",
                "Colocar mal los datos: A y C deben ser valores de la misma magnitud.",
                "Aplicar proporcionalidad a magnitudes que no lo son, como la edad y la altura."],
        limits="Resuelve la regla de tres simple. La regla de tres compuesta, con tres o más magnitudes, se resuelve encadenando reglas simples.",
        faq=[("¿Cómo sé si es directa o inversa?", "Si al duplicar una magnitud la otra también se duplica, es directa. Si se reduce a la mitad, es inversa."),
             ("¿Qué es la constante de proporcionalidad?", "En la directa es el cociente B/A, el valor por unidad. En la inversa es el producto A × B, que se mantiene en todos los casos.")],
        related=["porcentajes", "fracciones", "ecuacion-primer-grado"], practice=True),

    "fracciones": tool(
        group="aritmetica", js="aritmetica", name="Operaciones con fracciones",
        title="Calculadora de fracciones: suma, resta, multiplicación y división",
        h1="Calculadora de fracciones paso a paso",
        intro="Suma, resta, multiplica y divide fracciones, números mixtos y decimales. Muestra el mínimo común múltiplo, la simplificación y el resultado decimal.",
        fields=[
            num("f1", "Primera fracción", "3/4", mode="text", hint="Ejemplos: 3/4, −2, 1 1/2, 0,25"),
            sel("op", "Operación", [("+", "+ suma"), ("-", "− resta"), ("*", "× multiplicación"), ("/", "÷ división")]),
            num("f2", "Segunda fracción", "5/6", mode="text"),
        ],
        formula=["a/b ± c/d: reduce a común denominador con mcm(b, d)", "a/b × c/d = (a·c) / (b·d)", "a/b ÷ c/d = a/b × d/c = (a·d) / (b·c)"],
        explain=[
            "Para sumar o restar fracciones necesitas el mismo denominador. El más cómodo es el mínimo común múltiplo de los denominadores: cada fracción se amplía multiplicando numerador y denominador por el mismo número.",
            "Para multiplicar no hace falta común denominador: se multiplican numeradores y denominadores. Dividir equivale a multiplicar por la fracción inversa. Al final se simplifica dividiendo entre el máximo común divisor.",
        ],
        example="3/4 + 5/6: mcm(4, 6) = 12, así que 3/4 = 9/12 y 5/6 = 10/12. La suma es 19/12, que es irreducible. Como número mixto, 1 7/12, y en decimal 1,58(3).",
        expect="19/12",
        errors=["Sumar numeradores y denominadores por separado: 3/4 + 5/6 no es 8/10.",
                "Olvidar invertir la segunda fracción al dividir.",
                "Dejar el resultado sin simplificar o perder el signo negativo."],
        limits="Admite enteros y fracciones de hasta 15 cifras en numerador y denominador, números mixtos positivos o negativos y decimales exactos. Escribe los decimales periódicos como fracción.",
        faq=[("¿Cómo escribo un número mixto?", "Deja un espacio entre la parte entera y la fracción: 2 1/3. Para un número negativo escribe −2 1/3."),
             ("¿Por qué se usa el mínimo común múltiplo?", "Cualquier múltiplo común sirve, pero con el mínimo los números son más pequeños y la simplificación final es más sencilla.")],
        related=["simplificar-fracciones", "minimo-comun-multiplo", "maximo-comun-divisor"], practice=True),

    "simplificar-fracciones": tool(
        group="aritmetica", js="aritmetica", name="Simplificar fracciones y decimal a fracción",
        title="Simplificar fracciones y pasar decimales a fracción generatriz",
        h1="Simplificar fracciones y convertir decimales en fracción",
        intro="Reduce una fracción a su forma irreducible con el máximo común divisor, o calcula la fracción generatriz de un decimal exacto o periódico.",
        fields=[num("fraccion", "Fracción o número decimal", "84/126", mode="text", hint="Ejemplos: 84/126, 0,75, 0,(3), 1,2(45)")],
        formula=["a/b = (a ÷ mcd) / (b ÷ mcd)", "Decimal exacto: número sin coma / 10ⁿ", "Periódico: (número completo − parte no periódica) / 99…900…"],
        explain=[
            "Una fracción es irreducible cuando numerador y denominador no tienen divisores comunes distintos de 1. Para llegar a ella en un solo paso se divide entre su máximo común divisor, que se obtiene con el algoritmo de Euclides o con la factorización en primos.",
            "Todo decimal exacto o periódico es un número racional y tiene una fracción generatriz. Escribe el periodo entre paréntesis: 0,(3) es 0,333…, y 1,2(45) es 1,24545…",
        ],
        example="84/126: mcd(84, 126) = 42, así que 84/126 = 2/3. Para 1,2(45): (1245 − 12) / 990 = 1233/990 = 137/110.",
        expect="2/3",
        errors=["Simplificar sumandos: en (2 + 3)/2 no se puede tachar el 2.",
                "Detenerse en una fracción que todavía se puede reducir, como 42/63.",
                "En los periódicos mixtos, olvidar los ceros del denominador por el anteperiodo."],
        limits="Numerador y denominador de hasta 15 cifras. En decimales, hasta 12 cifras enteras y 15 en anteperiodo y periodo. La factorización se muestra para números de hasta 10¹².",
        faq=[("¿0,(9) es igual a 1?", "Sí. Su fracción generatriz es 9/9 = 1. Un periodo de nueves equivale al decimal exacto siguiente."),
             ("¿Cómo sé si una fracción dará un decimal exacto?", "Si, una vez simplificada, el denominador solo tiene los factores primos 2 y 5, el decimal es exacto. Si no, es periódico.")],
        related=["fracciones", "maximo-comun-divisor", "numeros-primos"], practice=True),

    "maximo-comun-divisor": tool(
        group="aritmetica", js="aritmetica", name="Máximo común divisor (MCD)",
        title="Calculadora del máximo común divisor (MCD) con Euclides",
        h1="Calculadora del máximo común divisor (MCD)",
        intro="Calcula el máximo común divisor de 2 a 10 números con dos métodos explicados: la descomposición en factores primos y el algoritmo de Euclides.",
        fields=[area("numeros", "Números enteros positivos", "84; 126; 210", hint="Sepáralos con punto y coma o espacios")],
        formula=["mcd: factores primos comunes con el menor exponente", "Euclides: mcd(a, b) = mcd(b, a mod b), hasta resto 0"],
        explain=[
            "El máximo común divisor es el mayor número que divide exactamente a todos los números dados. Se usa para simplificar fracciones y para repartir en grupos iguales del mayor tamaño posible.",
            "El algoritmo de Euclides sustituye el par (a, b) por (b, resto de a ÷ b) hasta que el resto es 0; el último divisor es el mcd. Es mucho más rápido que factorizar cuando los números son grandes.",
        ],
        example="84 = 2² · 3 · 7, 126 = 2 · 3² · 7 y 210 = 2 · 3 · 5 · 7. Los factores comunes con menor exponente son 2 · 3 · 7 = 42.",
        expect="42",
        errors=["Tomar el mayor exponente, que corresponde al mínimo común múltiplo.",
                "Incluir factores que no aparecen en todos los números.",
                "Confundir el último resto distinto de cero con el último cociente en Euclides."],
        limits="Admite de 2 a 10 enteros entre 1 y 10¹².",
        faq=[("¿Qué significa que dos números sean primos entre sí?", "Que su máximo común divisor es 1, aunque ninguno de los dos sea primo: 8 y 15 son primos entre sí."),
             ("¿Para qué sirve el MCD en problemas?", "Para repartir cantidades en partes iguales lo más grandes posible, por ejemplo cortar dos cuerdas de 84 y 126 cm en trozos iguales sin que sobre nada.")],
        related=["minimo-comun-multiplo", "numeros-primos", "simplificar-fracciones"], practice=True),

    "minimo-comun-multiplo": tool(
        group="aritmetica", js="aritmetica", name="Mínimo común múltiplo (MCM)",
        title="Calculadora del mínimo común múltiplo (MCM) con factorización",
        h1="Calculadora del mínimo común múltiplo (MCM)",
        intro="Calcula el mínimo común múltiplo de 2 a 10 números con la descomposición en factores primos y la comprobación mediante el máximo común divisor.",
        fields=[area("numeros", "Números enteros positivos", "12; 18; 30", hint="Sepáralos con punto y coma o espacios")],
        formula=["mcm: factores primos comunes y no comunes con el mayor exponente", "mcm(a, b) = a × b / mcd(a, b)"],
        explain=[
            "El mínimo común múltiplo es el menor número, distinto de cero, que es múltiplo de todos los números dados. Se necesita para sumar fracciones y para resolver problemas de coincidencias periódicas.",
            "Con dos números, el producto de ambos es igual al producto de su mcd por su mcm, lo que permite comprobar el resultado.",
        ],
        example="12 = 2² · 3, 18 = 2 · 3² y 30 = 2 · 3 · 5. Tomando cada primo con su mayor exponente: 2² · 3² · 5 = 180.",
        expect="180",
        errors=["Multiplicar todos los números entre sí: 12 × 18 × 30 es múltiplo común, pero no el mínimo.",
                "Usar el menor exponente, que da el máximo común divisor.",
                "Olvidar los factores que solo aparecen en uno de los números."],
        limits="Admite de 2 a 10 enteros entre 1 y 10¹². El resultado se calcula con enteros de precisión arbitraria.",
        faq=[("¿Cuándo se usa el mcm en problemas?", "Cuando se busca cuándo coinciden sucesos periódicos: dos autobuses que salen cada 12 y 18 minutos vuelven a coincidir a los 36 minutos."),
             ("¿El mcm puede ser uno de los números?", "Sí, si ese número es múltiplo de todos los demás: mcm(4, 12) = 12.")],
        related=["maximo-comun-divisor", "fracciones", "numeros-primos"], practice=True),

    "numeros-primos": tool(
        group="aritmetica", js="aritmetica", name="Números primos y factorización",
        title="¿Es primo? Calculadora de factorización en números primos",
        h1="Números primos y descomposición en factores",
        intro="Comprueba si un número es primo y descomponlo en factores primos con divisiones sucesivas. Calcula también el número de divisores y la lista completa.",
        fields=[num("numero", "Número entero (de 2 a 10¹²)", 360, mode="numeric")],
        formula=["n = p₁^a · p₂^b · …", "Número de divisores = (a + 1)(b + 1)…", "Basta probar divisores primos hasta √n"],
        explain=[
            "Un número primo es un entero mayor que 1 que solo es divisible entre 1 y entre sí mismo. Los demás enteros mayores que 1 son compuestos y se pueden escribir de forma única como producto de primos (teorema fundamental de la aritmética).",
            "Para factorizar se divide entre el menor primo posible repetidamente. Si ningún primo hasta la raíz cuadrada del número lo divide, el número es primo.",
        ],
        example="360 ÷ 2 = 180, ÷ 2 = 90, ÷ 2 = 45, ÷ 3 = 15, ÷ 3 = 5, ÷ 5 = 1. Por tanto 360 = 2³ · 3² · 5 y tiene (3 + 1)(2 + 1)(1 + 1) = 24 divisores.",
        expect="No, es compuesto",
        errors=["Considerar primo el 1: no lo es, porque solo tiene un divisor.",
                "Pensar que todos los impares son primos: 9, 15 o 21 son compuestos.",
                "Dejar factores compuestos en la descomposición, como 360 = 4 · 90."],
        limits="Analiza enteros entre 2 y 10¹² mediante divisiones de prueba. La lista de divisores se muestra cuando hay 96 o menos.",
        faq=[("¿El 2 es primo?", "Sí. Es el único número primo par."),
             ("¿Cuántos números primos hay?", "Infinitos, como demostró Euclides. Entre 1 y 100 hay 25.")],
        related=["maximo-comun-divisor", "minimo-comun-multiplo", "potencias-y-raices"], practice=True),

    "potencias-y-raices": tool(
        group="aritmetica", js="aritmetica", name="Potencias y raíces",
        title="Calculadora de potencias y raíces con radicales simplificados",
        h1="Calculadora de potencias y raíces",
        intro="Calcula potencias con exponente entero, también negativo, y raíces de cualquier índice. Simplifica radicales como √72 = 6√2 y muestra el valor decimal.",
        fields=[
            sel("modo", "Operación", [("raiz", "Raíz ⁿ√x"), ("potencia", "Potencia bⁿ")]),
            num("radicando", "Radicando x", 72, when="modo=raiz", mode="text"),
            num("indice", "Índice n (2 = raíz cuadrada)", 2, when="modo=raiz", mode="numeric"),
            num("base", "Base b", "2/3", when="modo=potencia", mode="text"),
            num("exponente", "Exponente n (entero)", -3, when="modo=potencia", mode="text"),
        ],
        formula=["bⁿ = b · b · … · b (n veces)", "b⁻ⁿ = 1 / bⁿ, b⁰ = 1", "ⁿ√(kⁿ · m) = k · ⁿ√m"],
        explain=[
            "Una potencia abrevia una multiplicación repetida. Un exponente negativo indica el inverso, y cualquier número distinto de cero elevado a 0 vale 1.",
            "Para simplificar un radical se descompone el radicando en factores primos y se sacan fuera los factores cuyo exponente alcanza el índice. Con índice par, el radicando no puede ser negativo en los números reales.",
        ],
        example="72 = 2³ · 3² = 6² · 2, así que √72 = 6√2 ≈ 8,485. En potencias, (2/3)⁻³ = (3/2)³ = 27/8.",
        expect="6√2",
        errors=["Pensar que (−2)² = −4: el cuadrado de un número negativo es positivo, mientras que −2² = −4.",
                "Creer que √(a + b) = √a + √b.",
                "Interpretar un exponente negativo como un resultado negativo."],
        limits="Exponentes enteros entre −100 y 100 e índices de raíz entre 2 y 20. El radical se simplifica de forma exacta cuando el radicando tiene hasta 12 cifras.",
        faq=[("¿Cuánto vale 0⁰?", "Es una indeterminación: no tiene un valor único y la calculadora no lo evalúa."),
             ("¿Existe la raíz cúbica de un número negativo?", "Sí. Con índice impar, la raíz de un negativo es negativa: ∛(−8) = −2.")],
        related=["notacion-cientifica", "logaritmos", "numeros-primos"], practice=True),

    "notacion-cientifica": tool(
        group="aritmetica", js="aritmetica", name="Notación científica",
        title="Convertir a notación científica y a número decimal",
        h1="Calculadora de notación científica",
        intro="Pasa un número a notación científica, o de notación científica a decimal, sin errores de redondeo. Indica las cifras significativas y la notación E.",
        fields=[
            sel("modo", "Conversión", [("a-cientifica", "Decimal → notación científica"), ("a-decimal", "Notación científica → decimal")]),
            num("numero", "Número decimal", "0,000452", when="modo=a-cientifica", mode="text", hint="También 3,2e5"),
            num("mantisa", "Mantisa a (1 ≤ |a| < 10)", "6,02", when="modo=a-decimal", mode="text"),
            num("exponente", "Exponente de 10", 23, when="modo=a-decimal", mode="text"),
        ],
        formula=["N = a × 10ⁿ, con 1 ≤ |a| < 10 y n entero", "Coma a la izquierda → n positivo; a la derecha → n negativo"],
        explain=[
            "La notación científica escribe números muy grandes o muy pequeños como una mantisa entre 1 y 10 multiplicada por una potencia de 10. El exponente cuenta cuántos lugares se mueve la coma.",
            "La calculadora trabaja con las cifras escritas, sin convertirlas a coma flotante, por lo que no introduce errores de redondeo.",
        ],
        example="En 0,000452 la coma se mueve 4 lugares a la derecha hasta 4,52, así que 0,000452 = 4,52 × 10⁻⁴. A la inversa, 6,02 × 10²³ = 602 000 000 000 000 000 000 000.",
        expect="4,52 × 10⁻⁴",
        errors=["Dejar una mantisa fuera del intervalo, como 45,2 × 10⁻⁵.",
                "Equivocar el signo del exponente al mover la coma.",
                "Confundir 10⁻⁴ con un número negativo: es positivo y pequeño."],
        limits="Hasta 60 caracteres por número y exponentes entre −300 y 300. En enteros terminados en ceros, como 1 500, los ceros finales se consideran no significativos.",
        faq=[("¿Qué significa 3,2E5 en la calculadora?", "Es la notación de las calculadoras para 3,2 × 10⁵ = 320 000."),
             ("¿Cuántas cifras significativas tiene 0,0500?", "Tres: 5, 0 y 0. Los ceros iniciales no cuentan; los finales tras la coma, sí.")],
        related=["potencias-y-raices", "logaritmos", "calculadora-cientifica"], practice=True),

    # ------------------------------------------------------------------ Álgebra
    "ecuacion-primer-grado": tool(
        group="algebra", js="algebra", name="Ecuaciones de primer grado",
        title="Resolver ecuaciones de primer grado paso a paso",
        h1="Calculadora de ecuaciones de primer grado",
        intro="Resuelve ecuaciones lineales de la forma ax + b = cx + d con transposición de términos, solución en fracción exacta y comprobación.",
        fields=[
            num("a", "a (coeficiente de x a la izquierda)", 3, mode="text"),
            num("b", "b (número a la izquierda)", -5, mode="text"),
            num("c", "c (coeficiente de x a la derecha)", 1, mode="text"),
            num("d", "d (número a la derecha)", 7, mode="text"),
        ],
        formula=["ax + b = cx + d", "(a − c)x = d − b", "x = (d − b) / (a − c), si a ≠ c"],
        explain=[
            "Resolver una ecuación es encontrar el valor de x que hace verdadera la igualdad. Se agrupan los términos con x en un miembro y los números en el otro; al pasar un término de miembro cambia de signo.",
            "Si los coeficientes de x se anulan, la ecuación no tiene solución (0 = número distinto de cero) o tiene infinitas (0 = 0).",
        ],
        example="3x − 5 = x + 7 → 3x − x = 7 + 5 → 2x = 12 → x = 6. Comprobación: 3 · 6 − 5 = 13 y 6 + 7 = 13.",
        expect="x = 6",
        errors=["No cambiar el signo al trasponer un término.",
                "Dividir solo uno de los términos del miembro, y no el miembro completo.",
                "Olvidar comprobar la solución sustituyéndola en la ecuación original."],
        limits="Resuelve ecuaciones ya reducidas a la forma ax + b = cx + d. Quita antes paréntesis y denominadores; los coeficientes pueden ser enteros, decimales o fracciones.",
        faq=[("¿Cómo introduzco 2(x + 3) = 10?", "Desarrolla el paréntesis: 2x + 6 = 0x + 10, es decir, a = 2, b = 6, c = 0, d = 10."),
             ("¿Qué es una identidad?", "Una igualdad que se cumple para cualquier valor de x, como 2x + 1 = 2x + 1.")],
        related=["ecuacion-segundo-grado", "sistemas-de-ecuaciones", "regla-de-tres"], practice=True),

    "ecuacion-segundo-grado": tool(
        group="algebra", js="algebra", name="Ecuaciones de segundo grado",
        title="Calculadora de ecuaciones de segundo grado con discriminante",
        h1="Calculadora de ecuaciones de segundo grado",
        intro="Resuelve ax² + bx + c = 0 con la fórmula general: discriminante, soluciones exactas con radicales o complejas, forma factorizada y gráfica de la parábola.",
        fields=[num("a", "a (coeficiente de x²)", 1, mode="text"), num("b", "b (coeficiente de x)", -5, mode="text"), num("c", "c (término independiente)", 6, mode="text")],
        formula=["x = (−b ± √Δ) / (2a)", "Δ = b² − 4ac", "Δ > 0: dos soluciones · Δ = 0: una doble · Δ < 0: ninguna real"],
        explain=[
            "El discriminante Δ = b² − 4ac decide cuántas soluciones reales hay. Si es un cuadrado perfecto, las soluciones son racionales; si no, se expresan con un radical simplificado.",
            "Cada solución real es un punto donde la parábola y = ax² + bx + c corta el eje x. Las ecuaciones incompletas (sin b o sin c) también pueden resolverse despejando o sacando factor común.",
        ],
        example="x² − 5x + 6 = 0: Δ = 25 − 24 = 1, así que x = (5 ± 1) / 2, es decir, x₁ = 3 y x₂ = 2. La forma factorizada es (x − 3)(x − 2).",
        expect="x₁ = 3, x₂ = 2",
        errors=["Olvidar el signo de b: si b = −5, entonces −b = 5 y b² = 25.",
                "Dividir solo la raíz entre 2a, y no todo el numerador.",
                "Concluir que no hay solución cuando Δ < 0: no hay soluciones reales, pero sí complejas."],
        limits="Coeficientes enteros, decimales o fracciones de hasta 15 cifras. El radical se simplifica cuando el discriminante (en forma de entero) tiene hasta 12 cifras.",
        faq=[("¿Qué pasa si a = 0?", "Ya no es de segundo grado. Usa la calculadora de ecuaciones de primer grado."),
             ("¿Para qué sirve la comprobación de Cardano-Vieta?", "La suma de las soluciones es −b/a y su producto c/a. Si coinciden, las soluciones son correctas.")],
        related=["ecuacion-primer-grado", "potencias-y-raices", "sistemas-de-ecuaciones"], practice=True),

    "sistemas-de-ecuaciones": tool(
        group="algebra", js="algebra", name="Sistemas de ecuaciones",
        title="Sistemas de ecuaciones 2x2 y 3x3: calculadora con Cramer y Gauss",
        h1="Calculadora de sistemas de ecuaciones lineales",
        intro="Resuelve sistemas de 2 y 3 ecuaciones con la regla de Cramer y clasifícalos con Gauss y Rouché-Frobenius. Fracciones exactas y gráfica de las rectas.",
        fields=[
            sel("n", "Número de incógnitas", [("2", "2 ecuaciones con 2 incógnitas (x, y)"), ("3", "3 ecuaciones con 3 incógnitas (x, y, z)")]),
            grid("s2", "Coeficientes del sistema 2×2", ["x", "y", "="], [[2, 3, 7], [1, -1, 1]], when="n=2"),
            grid("s3", "Coeficientes del sistema 3×3", ["x", "y", "z", "="], [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]], when="n=3"),
        ],
        formula=["x = Δx / |A|, y = Δy / |A|, z = Δz / |A| (Cramer)", "|A| ≠ 0: compatible determinado", "rango(A) = rango(A|b) < n: indeterminado · rango(A) ≠ rango(A|b): incompatible"],
        explain=[
            "Escribe cada ecuación en la forma ax + by (+ cz) = término independiente. Si el determinante de los coeficientes no es cero, el sistema tiene una única solución y la regla de Cramer la da como cociente de determinantes.",
            "Si el determinante es cero, el teorema de Rouché-Frobenius compara rangos: el sistema puede tener infinitas soluciones, que se expresan con parámetros, o ninguna.",
        ],
        example="2x + 3y = 7 y x − y = 1: |A| = 2 · (−1) − 3 · 1 = −5, Δx = −10 y Δy = −5, así que x = 2 e y = 1. Gráficamente, las dos rectas se cortan en (2, 1).",
        expect="x = 2, y = 1",
        errors=["Desordenar las incógnitas entre ecuaciones o dejar términos en el miembro equivocado.",
                "Olvidar escribir 0 en el coeficiente de una incógnita que no aparece.",
                "Aplicar Cramer cuando el determinante vale 0."],
        limits="Sistemas lineales cuadrados de 2 o 3 incógnitas con coeficientes exactos de hasta 15 cifras. Los métodos de sustitución, igualación y reducción dan la misma solución.",
        faq=[("¿Qué significa sistema compatible indeterminado?", "Que tiene infinitas soluciones: las ecuaciones no son independientes y una incógnita queda libre como parámetro λ."),
             ("¿Cómo introduzco x = 5?", "Como 1·x + 0·y = 5.")],
        related=["matrices-determinantes", "ecuacion-primer-grado", "ecuacion-segundo-grado"], practice=True),

    # ------------------------------------------------------------------ Geometría
    "teorema-de-pitagoras": tool(
        group="geometria", js="geometria", name="Teorema de Pitágoras",
        title="Calculadora del teorema de Pitágoras: hipotenusa y catetos",
        h1="Calculadora del teorema de Pitágoras",
        intro="Calcula la hipotenusa o un cateto de un triángulo rectángulo con resultado exacto en radicales, área, perímetro, ángulos y dibujo a escala.",
        fields=[
            sel("modo", "¿Qué lado buscas?", [("hipotenusa", "La hipotenusa (conozco los dos catetos)"), ("cateto", "Un cateto (conozco la hipotenusa y el otro cateto)")]),
            num("a", "Cateto a", 3, mode="text"),
            num("b", "Cateto b", 4, when="modo=hipotenusa", mode="text"),
            num("c", "Hipotenusa c", 10, when="modo=cateto", mode="text"),
            sel("unidad", "Unidad", UNITS),
        ],
        formula=["c² = a² + b²", "c = √(a² + b²)", "b = √(c² − a²)"],
        explain=[
            "En todo triángulo rectángulo, el cuadrado de la hipotenusa (el lado opuesto al ángulo recto, que es el mayor) es igual a la suma de los cuadrados de los catetos.",
            "Si los lados son enteros, el resultado puede ser exacto, como en la terna 3, 4, 5, o un radical simplificado, como 5√2.",
        ],
        example="Con catetos de 3 y 4 cm: c² = 9 + 16 = 25, así que c = 5 cm. El área es 3 · 4 / 2 = 6 cm².",
        expect="5 cm",
        errors=["Sumar los lados sin elevarlos al cuadrado: la hipotenusa no es 3 + 4.",
                "Sumar los cuadrados al buscar un cateto: hay que restar a la hipotenusa.",
                "Aplicarlo a triángulos que no son rectángulos."],
        limits="Solo para triángulos rectángulos. Para otros triángulos se usan los teoremas del seno y del coseno.",
        faq=[("¿Qué es una terna pitagórica?", "Tres enteros que cumplen a² + b² = c², como 3-4-5, 5-12-13 u 8-15-17."),
             ("¿Cómo sé si un triángulo es rectángulo?", "Comprueba si el cuadrado del lado mayor es igual a la suma de los cuadrados de los otros dos.")],
        related=["areas-figuras", "razones-trigonometricas", "potencias-y-raices"], practice=True),

    "areas-figuras": tool(
        group="geometria", js="geometria", name="Áreas de figuras planas",
        title="Calculadora de áreas: círculo, triángulo, trapecio, rombo y más",
        h1="Calculadora de áreas de figuras planas",
        intro="Calcula el área y el perímetro de 10 figuras planas, del cuadrado al polígono regular, con fórmula, sustitución, resultado exacto con π y dibujo.",
        fields=[
            sel("figura", "Figura", [("circulo", "Círculo"), ("cuadrado", "Cuadrado"), ("rectangulo", "Rectángulo"), ("triangulo", "Triángulo (base y altura)"), ("triangulo-lados", "Triángulo (tres lados, Herón)"), ("trapecio", "Trapecio"), ("rombo", "Rombo"), ("paralelogramo", "Paralelogramo (romboide)"), ("poligono-regular", "Polígono regular"), ("elipse", "Elipse")]),
            num("r", "Radio r", 5, when="figura=circulo", mode="text"),
            num("l", "Lado l", 4, when="figura=cuadrado|poligono-regular", mode="text"),
            num("n", "Número de lados n", 6, when="figura=poligono-regular", mode="numeric"),
            num("b", "Base b", 8, when="figura=rectangulo|triangulo|paralelogramo", mode="text"),
            num("h", "Altura h", 5, when="figura=rectangulo|triangulo|paralelogramo|trapecio", mode="text"),
            num("B", "Base mayor B", 10, when="figura=trapecio", mode="text"),
            num("bm", "Base menor b", 6, when="figura=trapecio", mode="text"),
            num("D", "Diagonal mayor D", 8, when="figura=rombo", mode="text"),
            num("d", "Diagonal menor d", 6, when="figura=rombo", mode="text"),
            num("s1", "Lado a", 5, when="figura=triangulo-lados", mode="text"),
            num("s2", "Lado b", 6, when="figura=triangulo-lados", mode="text"),
            num("s3", "Lado c", 7, when="figura=triangulo-lados", mode="text"),
            num("ea", "Semieje mayor a", 5, when="figura=elipse", mode="text"),
            num("eb", "Semieje menor b", 3, when="figura=elipse", mode="text"),
            sel("unidad", "Unidad", UNITS),
        ],
        formula=["Círculo: A = πr² · Triángulo: A = b·h/2", "Trapecio: A = (B + b)·h/2 · Rombo: A = D·d/2", "Polígono regular: A = P·ap/2 · Herón: A = √(s(s−a)(s−b)(s−c))"],
        explain=[
            "El área mide la superficie encerrada por una figura y se expresa en unidades cuadradas. El perímetro mide la longitud del contorno, en unidades lineales.",
            "Cuando la fórmula incluye π, el resultado se da de forma exacta (por ejemplo 25π cm²) y con su valor aproximado. Si conoces los tres lados de un triángulo pero no su altura, usa la fórmula de Herón.",
        ],
        example="Un círculo de 5 cm de radio tiene un área de π · 5² = 25π ≈ 78,54 cm² y una circunferencia de 10π ≈ 31,42 cm.",
        expect="25π ≈ 78,539816 cm²",
        errors=["Usar el diámetro en lugar del radio en πr².",
                "Tomar como altura un lado oblicuo en triángulos, trapecios o paralelogramos.",
                "Mezclar unidades o expresar el área en unidades lineales."],
        limits="Las medidas deben estar en la misma unidad. El perímetro del trapecio y del paralelogramo requiere los lados oblicuos, y el de la elipse se da con la aproximación de Ramanujan.",
        faq=[("¿Cuál es la diferencia entre círculo y circunferencia?", "La circunferencia es la línea curva; el círculo es la superficie que encierra. El área es del círculo y la longitud, de la circunferencia."),
             ("¿Qué es la apotema?", "En un polígono regular, la distancia del centro al punto medio de un lado.")],
        related=["teorema-de-pitagoras", "volumenes", "razones-trigonometricas"], practice=True),

    "volumenes": tool(
        group="geometria", js="geometria", name="Volúmenes de cuerpos geométricos",
        title="Calculadora de volúmenes: cubo, cilindro, cono, esfera y pirámide",
        h1="Calculadora de volúmenes y áreas de cuerpos geométricos",
        intro="Calcula el volumen, el área total y la capacidad en litros de cubos, ortoedros, cilindros, conos, esferas y pirámides, con fórmulas y pasos.",
        fields=[
            sel("cuerpo", "Cuerpo geométrico", [("cilindro", "Cilindro"), ("cubo", "Cubo"), ("ortoedro", "Ortoedro (prisma rectangular)"), ("cono", "Cono"), ("esfera", "Esfera"), ("piramide", "Pirámide de base cuadrada")]),
            num("r", "Radio r", 2, when="cuerpo=cilindro|cono|esfera", mode="text"),
            num("l", "Arista o lado de la base l", 6, when="cuerpo=cubo|ortoedro|piramide", mode="text"),
            num("w", "Ancho w", 3, when="cuerpo=ortoedro", mode="text"),
            num("h", "Altura h", 5, when="cuerpo=cilindro|cono|ortoedro|piramide", mode="text"),
            sel("unidad", "Unidad", [("dm", "decímetros (dm)")] + [u for u in UNITS if u[0] != "dm"]),
        ],
        formula=["Prisma y cilindro: V = área de la base × altura", "Cono y pirámide: V = área de la base × altura / 3", "Esfera: V = 4/3 · π · r³"],
        explain=[
            "El volumen mide el espacio que ocupa un cuerpo, en unidades cúbicas. Los cuerpos que terminan en punta (cono y pirámide) tienen un tercio del volumen del prisma o cilindro con la misma base y altura.",
            "La capacidad se obtiene de la equivalencia 1 dm³ = 1 litro, de modo que 1 m³ = 1 000 L y 1 cm³ = 1 mL.",
        ],
        example="Un cilindro de 2 dm de radio y 5 dm de altura tiene V = π · 2² · 5 = 20π ≈ 62,83 dm³, es decir, unos 62,83 litros.",
        expect="20π ≈ 62,831853 dm³",
        errors=["Olvidar dividir entre 3 en conos y pirámides.",
                "Usar la generatriz del cono como altura.",
                "Convertir mal las unidades cúbicas: 1 m³ son 1 000 000 cm³, no 100."],
        limits="Los datos deben estar en la misma unidad. Para la pirámide se supone base cuadrada; para otras bases usa V = área de la base × altura / 3.",
        faq=[("¿Cuántos litros caben en un metro cúbico?", "1 000 litros, porque 1 m³ = 1 000 dm³ y 1 dm³ = 1 L."),
             ("¿Por qué el cono es un tercio del cilindro?", "Es un resultado del cálculo integral, comprobable llenando un cilindro con tres conos de la misma base y altura.")],
        related=["areas-figuras", "teorema-de-pitagoras", "notacion-cientifica"], practice=True),

    # ------------------------------------------------------------------ Estadística
    "media-mediana-moda": tool(
        group="estadistica", js="estadistica", name="Media, mediana y moda",
        title="Calculadora de media, mediana y moda con tabla de frecuencias",
        h1="Calculadora de media, mediana y moda",
        intro="Calcula la media aritmética, la mediana, la moda y el rango de una lista de datos, con los datos ordenados, la tabla de frecuencias y un gráfico.",
        fields=[area("datos", "Datos", "7; 5; 8; 6; 9; 5; 8; 8; 3; 6", hint="Separados por punto y coma o espacios. Decimales con coma")],
        formula=["Media: x̄ = Σxᵢ / n", "Mediana: valor central de los datos ordenados", "Moda: valor con mayor frecuencia"],
        explain=[
            "La media reparte el total a partes iguales; la mediana deja la mitad de los datos por debajo y la otra mitad por encima; la moda es el dato más repetido.",
            "Con valores atípicos o distribuciones asimétricas, la mediana representa mejor el centro que la media. Si ningún valor se repite, o todos se repiten igual, no hay moda.",
        ],
        example="Para 7, 5, 8, 6, 9, 5, 8, 8, 3, 6: la suma es 65 y n = 10, así que la media es 6,5. Ordenados, los valores centrales son 6 y 7, y la mediana es 6,5. La moda es 8, que aparece tres veces.",
        expect="6,5",
        errors=["Calcular la mediana sin ordenar antes los datos.",
                "Con un número par de datos, elegir uno de los centrales en lugar de su media.",
                "Separar los datos con comas cuando se usan comas decimales."],
        limits="De 1 a 1 000 datos. Para datos agrupados en intervalos se necesitan las marcas de clase y las frecuencias.",
        faq=[("¿Cómo separo los datos?", "Con punto y coma, espacios o saltos de línea. Usa la coma solo para los decimales: 2,5; 3; 4,75."),
             ("¿Puede haber varias modas?", "Sí. Con dos valores igual de frecuentes la distribución es bimodal, y con más, multimodal.")],
        related=["desviacion-estandar", "media-ponderada", "probabilidad"], practice=True),

    "desviacion-estandar": tool(
        group="estadistica", js="estadistica", name="Desviación típica o estándar",
        title="Calculadora de desviación típica (estándar) y varianza con pasos",
        h1="Calculadora de desviación típica y varianza",
        intro="Calcula la desviación típica o estándar y la varianza, poblacional o muestral, con la tabla de desviaciones respecto a la media y el coeficiente de variación.",
        fields=[sel("tipo", "Los datos son", [("poblacion", "Toda la población (divide entre n)"), ("muestra", "Una muestra (divide entre n − 1)")]),
                area("datos", "Datos", "2; 4; 4; 4; 5; 5; 7; 9", hint="Separados por punto y coma o espacios")],
        formula=["σ = √( Σ(xᵢ − x̄)² / n )", "s = √( Σ(xᵢ − x̄)² / (n − 1) )", "CV = σ / |x̄| × 100 %"],
        explain=[
            "La desviación típica (en Latinoamérica, desviación estándar) mide cuánto se alejan los datos de la media. La varianza es su cuadrado.",
            "Si los datos son toda la población se divide entre n. Si son una muestra para estimar la población, se divide entre n − 1 (corrección de Bessel), lo que da un valor algo mayor.",
        ],
        example="Para 2, 4, 4, 4, 5, 5, 7, 9 la media es 5. Los cuadrados de las desviaciones suman 32. La varianza poblacional es 32 / 8 = 4 y la desviación típica, σ = 2.",
        expect="2",
        errors=["Sumar las desviaciones sin elevarlas al cuadrado: siempre suman 0.",
                "Confundir la fórmula poblacional con la muestral.",
                "Dar la varianza como si fuera la desviación típica."],
        limits="De 1 a 1 000 datos (al menos 2 para la versión muestral). Los cálculos intermedios son exactos y la raíz final se redondea.",
        faq=[("¿Qué diferencia hay entre σ y s?", "σ describe una población completa; s estima la dispersión de una población a partir de una muestra."),
             ("¿Una desviación típica de 0 qué significa?", "Que todos los datos son iguales.")],
        related=["media-mediana-moda", "media-ponderada", "probabilidad"], practice=True),

    "media-ponderada": tool(
        group="estadistica", js="estadistica", name="Media ponderada de notas",
        title="Calculadora de nota media ponderada y nota necesaria",
        h1="Calculadora de media ponderada de notas",
        intro="Calcula tu nota media ponderada con porcentajes o créditos, y la nota que necesitas en un examen para aprobar. Para escalas de 10, 20, 7, 5 o 100.",
        fields=[
            sel("modo", "¿Qué quieres calcular?", [("media", "Mi media ponderada"), ("necesaria", "La nota que necesito en la prueba pendiente")]),
            area("notas", "Notas obtenidas", "7; 5,5; 8", hint="Separadas por punto y coma"),
            area("pesos", "Peso de cada nota (% o créditos)", "40; 40; 20", hint="En el mismo orden que las notas"),
            num("pendiente", "Peso de la prueba pendiente", 40, when="modo=necesaria", mode="text"),
            num("objetivo", "Nota final que quieres", 5, when="modo=necesaria", mode="text"),
            num("maxima", "Nota máxima de la escala", 10, mode="text"),
        ],
        formula=["Media ponderada = Σ(notaᵢ × pesoᵢ) / Σ pesoᵢ", "Nota necesaria = (objetivo × (W + w) − Σ nota·peso) / w"],
        explain=[
            "En la media ponderada cada nota cuenta según su peso: un examen del 40 % influye el doble que un trabajo del 20 %. Si todos los pesos son iguales, coincide con la media simple.",
            "Los pesos pueden ser porcentajes que suman 100, créditos de asignaturas o cualquier valor proporcional: la calculadora divide siempre entre su suma.",
        ],
        example="Notas 7 (40 %), 5,5 (40 %) y 8 (20 %): 7 · 40 + 5,5 · 40 + 8 · 20 = 660, y 660 / 100 = 6,6.",
        expect="6,6",
        errors=["Hacer la media simple cuando las pruebas tienen distinto peso.",
                "Introducir los pesos en distinto orden que las notas.",
                "Olvidar que el centro puede redondear o exigir nota mínima en algunas pruebas."],
        limits="Hasta 50 notas. El reglamento de cada centro puede fijar redondeos, notas mínimas o recuperaciones que no se reflejan aquí.",
        faq=[("¿Cómo calculo la media del expediente por créditos?", "Introduce la nota de cada asignatura y sus créditos como peso. Es la media ponderada por créditos."),
             ("¿Sirve para la escala chilena de 1 a 7 o la colombiana de 0 a 5?", "Sí. Cambia la nota máxima de la escala para validar los datos.")],
        related=["media-mediana-moda", "porcentajes", "desviacion-estandar"], practice=True),

    # ------------------------------------------------------------------ Probabilidad
    "probabilidad": tool(
        group="probabilidad", js="probabilidad", name="Probabilidad",
        title="Calculadora de probabilidad: Laplace, sucesos y binomial",
        h1="Calculadora de probabilidad",
        intro="Calcula probabilidades con la regla de Laplace, la unión, intersección y condicionada de dos sucesos, y la distribución binomial, con fracciones exactas.",
        fields=[
            sel("modo", "Tipo de problema", [("simple", "Un suceso (casos favorables / posibles)"), ("dos", "Dos sucesos A y B"), ("binomial", "Distribución binomial")]),
            num("favorables", "Casos favorables", 3, when="modo=simple", mode="numeric"),
            num("posibles", "Casos posibles", 6, when="modo=simple", mode="numeric"),
            num("pa", "P(A)", "1/2", when="modo=dos", mode="text", hint="Fracción, decimal o %"),
            num("pb", "P(B)", "1/3", when="modo=dos", mode="text"),
            sel("relacion", "Relación entre A y B", [("independientes", "Independientes"), ("incompatibles", "Incompatibles (no pueden ocurrir a la vez)"), ("conocida", "Conozco P(A ∩ B)")], when="modo=dos"),
            num("pab", "P(A ∩ B)", "1/6", when="relacion=conocida", mode="text"),
            num("n", "Número de ensayos n", 10, when="modo=binomial", mode="numeric"),
            num("k", "Número de éxitos k", 3, when="modo=binomial", mode="numeric"),
            num("p", "Probabilidad de éxito p", "0,5", when="modo=binomial", mode="text"),
        ],
        formula=["Laplace: P(A) = casos favorables / casos posibles", "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)", "Binomial: P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ"],
        explain=[
            "La probabilidad mide de 0 (imposible) a 1 (seguro) lo verosímil que es un suceso. La regla de Laplace solo vale si todos los resultados son igual de probables, como en un dado equilibrado.",
            "Para dos sucesos, la unión resta la intersección para no contarla dos veces. La distribución binomial cuenta los éxitos en n repeticiones independientes de un mismo experimento.",
        ],
        example="Al lanzar un dado, P(par) = 3/6 = 1/2 = 0,5. Si A y B son independientes con P(A) = 1/2 y P(B) = 1/3, P(A ∩ B) = 1/6 y P(A ∪ B) = 1/2 + 1/3 − 1/6 = 2/3.",
        expect="1/2 = 0,5",
        errors=["Aplicar Laplace con resultados que no son equiprobables.",
                "Sumar P(A) + P(B) sin restar la intersección.",
                "Confundir sucesos incompatibles con sucesos independientes."],
        limits="Con el modo «Un suceso» se suponen resultados equiprobables. La binomial admite hasta 200 ensayos y probabilidades de hasta seis cifras en numerador y denominador.",
        faq=[("¿Puedo introducir probabilidades en porcentaje?", "Sí: 25 %, 0,25 y 1/4 son equivalentes."),
             ("¿Qué diferencia hay entre incompatibles e independientes?", "Incompatibles no pueden ocurrir a la vez. Independientes pueden ocurrir juntos, pero uno no altera la probabilidad del otro.")],
        related=["combinatoria", "media-mediana-moda", "fracciones"], practice=True),

    "combinatoria": tool(
        group="probabilidad", js="probabilidad", name="Combinaciones y permutaciones",
        title="Calculadora de combinaciones, variaciones y permutaciones",
        h1="Calculadora de combinatoria: combinaciones, variaciones y permutaciones",
        intro="Calcula permutaciones, variaciones y combinaciones con y sin repetición con enteros exactos, fórmula y desarrollo. Te ayuda a elegir el tipo adecuado.",
        fields=[
            sel("tipo", "Tipo de agrupación", [("combinaciones", "Combinaciones C(n, k): sin orden, sin repetición"), ("variaciones", "Variaciones V(n, k): con orden, sin repetición"), ("permutaciones", "Permutaciones P(n): ordenar todos"), ("variaciones-repeticion", "Variaciones con repetición"), ("combinaciones-repeticion", "Combinaciones con repetición"), ("permutaciones-repeticion", "Permutaciones con elementos repetidos")]),
            num("n", "Número de elementos n", 10, when="tipo=combinaciones|variaciones|permutaciones|variaciones-repeticion|combinaciones-repeticion", mode="numeric"),
            num("k", "Elementos por grupo k", 3, when="tipo=combinaciones|variaciones|variaciones-repeticion|combinaciones-repeticion", mode="numeric"),
            area("repeticiones", "Veces que se repite cada elemento", "2; 2; 1", when="tipo=permutaciones-repeticion", hint="Ejemplo: en «CASAS», C=1, A=2, S=2"),
        ],
        formula=["C(n, k) = n! / (k! (n − k)!)", "V(n, k) = n! / (n − k)!, VR = nᵏ", "P(n) = n!, PR = n! / (a! b! …), CR(n, k) = C(n + k − 1, k)"],
        explain=[
            "Dos preguntas deciden la fórmula: ¿importa el orden? y ¿se pueden repetir los elementos? Si importa el orden son variaciones (o permutaciones si se usan todos los elementos); si no importa, combinaciones.",
            "En Latinoamérica, las variaciones se llaman a menudo permutaciones de n elementos tomados de k en k. La calculadora usa enteros exactos, así que el resultado no se redondea aunque tenga cientos de cifras.",
        ],
        example="Con 10 personas se pueden formar C(10, 3) = (10 · 9 · 8) / (3 · 2 · 1) = 120 grupos distintos de 3. Si el orden importara (presidente, secretario y tesorero), serían V(10, 3) = 720.",
        expect="120",
        errors=["Usar variaciones cuando el orden no importa, como al formar un equipo.",
                "Olvidar dividir entre k! en las combinaciones.",
                "No tener en cuenta las repeticiones al ordenar letras de una palabra."],
        limits="n hasta 1 000 y k hasta 1 000 con repetición. Los resultados de más de 60 cifras se muestran en notación científica junto al número de cifras.",
        faq=[("¿Cuántas quinielas o combinaciones de lotería hay?", "Para elegir 6 números de 49 sin orden: C(49, 6) = 13 983 816."),
             ("¿Qué es 0!?", "Por convenio 0! = 1, para que las fórmulas funcionen también cuando k = 0 o k = n.")],
        related=["probabilidad", "potencias-y-raices", "numeros-primos"], practice=True),

    # ------------------------------------------------------------------ Trigonometría
    "grados-radianes": tool(
        group="trigonometria", js="trigonometria", name="Grados y radianes",
        title="Convertir grados a radianes y radianes a grados con π",
        h1="Conversor de grados a radianes y de radianes a grados",
        intro="Convierte ángulos entre grados, radianes, múltiplos de π y grados, minutos y segundos, con el resultado exacto en π y el dibujo del ángulo.",
        fields=[
            sel("modo", "Conversión", [("grados", "Grados → radianes"), ("radianes", "Radianes (decimal) → grados"), ("pi", "Múltiplo de π → grados"), ("gms", "Grados, minutos y segundos → decimal y radianes")]),
            num("grados", "Ángulo en grados", 135, when="modo=grados", mode="text"),
            num("radianes", "Ángulo en radianes", 1, when="modo=radianes", mode="text"),
            num("k", "Coeficiente k de kπ (por ejemplo 3/4)", "5/6", when="modo=pi", mode="text"),
            num("g", "Grados", 45, when="modo=gms", mode="text"),
            num("m", "Minutos", 30, when="modo=gms", mode="text"),
            num("s", "Segundos", 15, when="modo=gms", mode="text"),
        ],
        formula=["180° = π rad", "radianes = grados × π / 180", "grados = radianes × 180 / π"],
        explain=[
            "Un radián es el ángulo cuyo arco mide lo mismo que el radio. Una vuelta completa son 2π radianes, es decir, 360°, y por eso 180° = π rad.",
            "Los ángulos habituales se escriben como fracciones de π: 30° = π/6, 45° = π/4, 90° = π/2. La calculadora da esa forma exacta además del valor decimal.",
        ],
        example="135° × π/180 = 3π/4 rad ≈ 2,356 rad. A la inversa, 5π/6 rad = 5/6 × 180° = 150°.",
        expect="3π/4 rad",
        errors=["Multiplicar por 180/π cuando se pasa de grados a radianes.",
                "Usar el modo de grados de la calculadora con ángulos en radianes, o al revés.",
                "Tratar los minutos como décimas de grado: 30′ son 0,5°, no 0,3°."],
        limits="Los minutos y segundos admiten valores de 0 a menos de 60. Las conversiones desde radianes decimales son aproximadas, porque π es irracional.",
        faq=[("¿Cuántos grados es un radián?", "Aproximadamente 57,2958°, es decir, 57° 17′ 45″."),
             ("¿Por qué se usan radianes?", "Simplifican las fórmulas del cálculo y de la física, como la longitud de arco s = r · θ.")],
        related=["razones-trigonometricas", "areas-figuras", "calculadora-cientifica"], practice=True),

    "razones-trigonometricas": tool(
        group="trigonometria", js="trigonometria", name="Razones trigonométricas",
        title="Calculadora de seno, coseno y tangente con valores exactos",
        h1="Calculadora de razones trigonométricas: seno, coseno y tangente",
        intro="Calcula seno, coseno, tangente, cosecante, secante y cotangente de cualquier ángulo, con valores exactos para ángulos notables, cuadrante y circunferencia goniométrica.",
        fields=[
            sel("unidad", "El ángulo está en", [("grados", "Grados (°)"), ("pi", "Múltiplo de π (radianes)"), ("radianes", "Radianes (decimal)")]),
            num("angulo", "Ángulo", 150, mode="text"),
        ],
        formula=["sen α = cateto opuesto / hipotenusa", "cos α = cateto contiguo / hipotenusa", "tg α = sen α / cos α; sen²α + cos²α = 1"],
        explain=[
            "En la circunferencia de radio 1, el punto correspondiente a un ángulo tiene coordenadas (cos α, sen α). Así se definen las razones para cualquier ángulo, también mayores de 90° o negativos.",
            "Los ángulos de 0°, 30°, 45°, 60° y 90° y sus equivalentes en los otros cuadrantes tienen valores exactos con raíces. El signo depende del cuadrante.",
        ],
        example="150° está en el segundo cuadrante con ángulo de referencia 30°: sen 150° = 1/2, cos 150° = −√3/2 y tg 150° = −√3/3.",
        expect="1/2 = 0,5",
        errors=["Tener la calculadora en radianes cuando el ángulo está en grados.",
                "Olvidar el signo según el cuadrante.",
                "Calcular la tangente de 90°, que no está definida."],
        limits="Los valores exactos se muestran para múltiplos de 30° y 45°. El resto de ángulos se calcula numéricamente con 10 cifras significativas.",
        faq=[("¿Qué es el ángulo de referencia?", "El ángulo agudo que forma el lado terminal con el eje x. Sus razones coinciden en valor absoluto con las del ángulo original."),
             ("¿Se escribe sen o sin?", "En español se usa sen; en las calculadoras en inglés aparece sin. Son la misma función.")],
        related=["grados-radianes", "teorema-de-pitagoras", "calculadora-cientifica"], practice=True),

    # ------------------------------------------------------------------ Avanzadas
    "logaritmos": tool(
        group="avanzadas", js="avanzadas", name="Logaritmos",
        title="Calculadora de logaritmos en cualquier base con pasos",
        h1="Calculadora de logaritmos",
        intro="Calcula logaritmos en cualquier base, neperianos y decimales. Detecta los resultados exactos, como log₈ 4 = 2/3, y explica el cambio de base.",
        fields=[num("base", "Base b (escribe e para el neperiano)", 2, mode="text"), num("argumento", "Argumento x", 32, mode="text")],
        formula=["log_b x = y  ⇔  bʸ = x", "log_b x = ln x / ln b (cambio de base)", "log(x·y) = log x + log y; log(xⁿ) = n · log x"],
        explain=[
            "El logaritmo responde a la pregunta: ¿a qué exponente hay que elevar la base para obtener el número? Por eso log₂ 32 = 5, porque 2⁵ = 32.",
            "La base debe ser positiva y distinta de 1, y el argumento, positivo. Cuando el argumento no es una potencia exacta de la base, se usa el cambio de base con logaritmos neperianos o decimales.",
        ],
        example="log₂ 32 = 5 porque 2⁵ = 32. En cambio, log₃ 7 = ln 7 / ln 3 ≈ 1,7712.",
        expect="5",
        errors=["Calcular el logaritmo de 0 o de un número negativo.",
                "Pensar que log(a + b) = log a + log b.",
                "Confundir log (base 10) con ln (base e)."],
        limits="Base y argumento racionales de hasta 15 y 30 cifras, o e como base. Los resultados no exactos se muestran con 12 cifras significativas.",
        faq=[("¿Cuánto vale log 1?", "0 en cualquier base, porque b⁰ = 1."),
             ("¿Qué es el número e?", "Una constante irracional, aproximadamente 2,71828, base de los logaritmos neperianos o naturales.")],
        related=["potencias-y-raices", "notacion-cientifica", "calculadora-cientifica"], practice=True),

    "matrices-determinantes": tool(
        group="avanzadas", js="algebra", name="Matrices y determinantes",
        title="Calculadora de determinantes, matriz inversa y rango",
        h1="Calculadora de matrices: determinante, inversa y rango",
        intro="Calcula el determinante de matrices 2×2, 3×3 y 4×4 (Sarrus o Gauss), la matriz inversa por Gauss-Jordan, el rango y la traspuesta, con fracciones exactas.",
        fields=[
            sel("n", "Tamaño de la matriz", [("3", "3 × 3"), ("2", "2 × 2"), ("4", "4 × 4")]),
            grid("m2", "Matriz 2×2", ["1", "2"], [[4, 7], [2, 6]], when="n=2", rowname="Fila"),
            grid("m3", "Matriz 3×3", ["1", "2", "3"], [[2, 1, 0], [1, 3, 1], [0, 1, 4]], when="n=3", rowname="Fila"),
            grid("m4", "Matriz 4×4", ["1", "2", "3", "4"], [[0, 2, 1, 3], [1, 0, 2, 1], [2, 1, 0, 1], [1, 1, 1, 0]], when="n=4", rowname="Fila"),
        ],
        formula=["|A| (2×2) = a·d − b·c", "Sarrus (3×3): suma de diagonales principales − suma de secundarias", "A⁻¹ existe si y solo si |A| ≠ 0"],
        explain=[
            "El determinante es un número asociado a una matriz cuadrada. Si es cero, la matriz es singular: no tiene inversa y sus filas son linealmente dependientes.",
            "La inversa se obtiene por Gauss-Jordan: se escribe la matriz junto a la identidad y se hacen operaciones por filas hasta convertir la izquierda en la identidad. La calculadora comprueba que A · A⁻¹ = I.",
        ],
        example="Para A = [[2, 1, 0], [1, 3, 1], [0, 1, 4]], la regla de Sarrus da |A| = 24 + 0 + 0 − 0 − 2 − 4 = 18, así que A tiene inversa.",
        expect="18",
        errors=["Aplicar la regla de Sarrus a matrices 4×4: solo vale para 3×3.",
                "Olvidar que intercambiar dos filas cambia el signo del determinante.",
                "Calcular la inversa de una matriz con determinante 0."],
        limits="Matrices cuadradas de orden 2, 3 o 4 con entradas exactas de hasta 15 cifras.",
        faq=[("¿Qué es el rango de una matriz?", "El número máximo de filas (o columnas) linealmente independientes."),
             ("¿Para qué sirve el determinante?", "Para saber si un sistema de ecuaciones tiene solución única, calcular inversas, áreas y volúmenes.")],
        related=["sistemas-de-ecuaciones", "ecuacion-primer-grado", "calculadora-cientifica"], practice=True),

    "calculadora-cientifica": tool(
        group="avanzadas", js="avanzadas", name="Calculadora científica",
        title="Calculadora científica online con jerarquía de operaciones",
        h1="Calculadora científica con operaciones paso a paso",
        intro="Calculadora científica gratuita con potencias, raíces, trigonometría en grados o radianes, logaritmos y factorial. Muestra el orden en que se resuelve cada operación.",
        fields=[
            sel("angulos", "Ángulos en", [("grados", "Grados (DEG)"), ("radianes", "Radianes (RAD)")]),
            expr("expresion", "Expresión", "2 + 3 × 4^2 − √(81) ÷ 3",
                 ["(", ")", "^", "√(", "π", "×", "÷", "sen(", "cos(", "tg(", "ln(", "log(", "!", "%"]),
        ],
        formula=["Orden: paréntesis → funciones → potencias → × y ÷ → + y −", "Funciones: sen, cos, tg, arcsen, arccos, arctg, √, ∛, ln, log, exp, abs", "Constantes: π y e; postfijos: ! y %"],
        explain=[
            "La calculadora interpreta la expresión con un analizador propio, sin ejecutar código, y la resuelve respetando la jerarquía de operaciones. Muestra la expresión con los paréntesis implícitos y cada operación en el orden en que se hace.",
            "Puedes usar coma o punto decimal, multiplicaciones implícitas como 2π o 3(4 + 1) y el teclado de símbolos. Las potencias se agrupan de derecha a izquierda: 2^3^2 = 2^9.",
        ],
        example="2 + 3 × 4^2 − √(81) ÷ 3: primero 4² = 16 y √81 = 9; después 3 × 16 = 48 y 9 ÷ 3 = 3; por último 2 + 48 − 3 = 47.",
        expect="47",
        errors=["Escribir −2^2 esperando 4: la potencia se calcula antes que el signo y el resultado es −4. Usa (−2)^2.",
                "Olvidar los paréntesis en divisiones con varios términos: 1/2π se interpreta como (1/2)×π. Para dividir entre 2π, escribe 1/(2π).",
                "Usar el modo de grados con ángulos en radianes, o al revés."],
        limits="Cálculo en coma flotante de doble precisión, con 12 cifras significativas en el resultado. El factorial admite enteros hasta 170. No calcula con variables ni resuelve ecuaciones.",
        faq=[("¿Cómo escribo una raíz cúbica?", "Con ∛(27) o como potencia: 27^(1/3)."),
             ("¿El símbolo % calcula descuentos?", "No. Aquí 50% equivale a 0,5. Para descuentos usa la calculadora de porcentajes.")],
        related=["logaritmos", "potencias-y-raices", "razones-trigonometricas"]),
}

FEATURED = ["ecuacion-segundo-grado", "fracciones", "porcentajes", "media-ponderada"]
