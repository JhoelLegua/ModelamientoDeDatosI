window.STUDY_DATA = {
  sessions: [
    {
      id: 1,
      shortTitle: "Flujo completo y Baseline",
      title: "Sesión 1 · El Mapa Completo del Modelamiento",
      subtitle: "Antes de aprender algoritmos: qué es entrenar, dividir datos, medir error y evitar hacer trampa sin querer.",
      labId: "lab-poly",
      analogy:
        "Imagina que quieres predecir cuánto venderá una tienda el próximo mes. Antes de usar cualquier matemática avanzada, haces lo mismo que un estudiante antes de un examen: estudias con una parte de los ejercicios (entrenamiento) y guardas ejercicios nuevos en un sobre cerrado (prueba) para comprobar al final si de verdad aprendiste o solo memorizaste.",
      concepts: [
        {
          title: "X (predictores) e y (objetivo)",
          text: "X son las pistas que conoces antes de decidir (ej. tamaño de la tienda, empleados). y es el número o categoría que quieres adivinar (ej. ventas)."
        },
        {
          title: "Regresión vs. Clasificación",
          text: "Si 'y' es un número continuo (dinero, vistas, temperatura) es Regresión. Si 'y' es una etiqueta (se va / se queda, paga / no paga) es Clasificación."
        },
        {
          title: "Modelo Base (Baseline)",
          text: "Es la regla más tonta posible (por ejemplo, predecir siempre el promedio). Todo modelo real tiene que ganarle claramente; si no, no sirve."
        },
        {
          title: "Fuga de información (Leakage)",
          text: "Usar pistas que en la vida real todavía no existirían al momento de decidir (ej. usar 'ventas con IVA' para predecir 'ventas'). Da errores casi cero falsos."
        }
      ],
      formula: {
        title: "Error Absoluto Medio (MAE) — ¿Cuánto se equivoca tu modelo en promedio?",
        parts: [
          { sym: "MAE", title: "MAE (Error Absoluto Medio)", desc: "El promedio de cuánto fallan tus predicciones, en las mismas unidades que tu variable objetivo (por ejemplo, bolivianos o vistas). Cuanto más cerca de 0, mejor." },
          { op: "=" },
          { sym: "1 / n", title: "Promedio entre n casos", desc: "Divides la suma total de errores entre la cantidad de filas evaluadas (n), para obtener un error típico por caso." },
          { op: "·" },
          { sym: "Σ", title: "Sumatoria (Σ)", desc: "Significa simplemente: repite el cálculo para cada fila de tu conjunto de prueba y suma todos esos resultados." },
          { sym: "| yᵢ − ŷᵢ |", title: "Valor absoluto del error", desc: "Restas el valor real (yᵢ) menos lo que predijo tu modelo (ŷᵢ). Las barras | | quitan el signo menos para que un error de +10 y uno de -10 no se cancelen entre sí." }
        ],
        example:
          "Ejemplo a mano con 3 tiendas: ventas reales = [100, 120, 80]; tu modelo predijo [110, 115, 95]. Errores absolutos: |100-110|=10, |120-115|=5, |80-95|=15. Promedio MAE = (10 + 5 + 15) / 3 = 10. En promedio te equivocas por 10 unidades. El RMSE hace algo parecido pero elevando al cuadrado cada error antes de promediar, por eso castiga mucho más los fallos grandes."
      },
      code: [
        {
          line: "X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)",
          title: "Separar datos de estudio y examen",
          desc: "Divide tus filas en dos grupos: 80 % para entrenar (train) y 20 % guardado bajo llave para evaluar al final (test).",
          whatIf: "Si cambias random_state (la semilla), te toca otro reparto distinto y el MAE cambia un poco. Por eso luego usarás validación cruzada."
        },
        {
          line: "base = DummyRegressor(strategy='mean').fit(X_train, y_train)",
          title: "Crear y entrenar el modelo base",
          desc: ".fit() siempre significa 'aprende de estos datos'. Aquí el modelo tonto solo calcula y memoriza el promedio de y_train.",
          whatIf: "Si usas strategy='median', predice la mediana (útil cuando hay valores extremos gigantes, como videos virales)."
        },
        {
          line: "modelo = LinearRegression().fit(X_train, y_train)",
          title: "Entrenar tu primer modelo real",
          desc: "Busca automáticamente los pesos que mejor conectan las columnas de X_train con los resultados de y_train.",
          whatIf: "Nunca hagas .fit() sobre X_test: eso sería estudiar con las respuestas del examen."
        },
        {
          line: "pred = modelo.predict(X_test)",
          title: "Hacer predicciones en datos nuevos",
          desc: ".predict() usa lo que el modelo aprendió para adivinar los resultados de X_test sin ver y_test.",
          whatIf: "La salida 'pred' es una lista de números del mismo tamaño que X_test."
        },
        {
          line: "mae = mean_absolute_error(y_test, pred)",
          title: "Calificar el examen",
          desc: "Compara las respuestas reales (y_test) contra las predicciones (pred) y calcula el error promedio.",
          whatIf: "Siempre compara este número contra el MAE del DummyRegressor para saber en qué porcentaje mejoraste."
        }
      ],
      traps: [
        "Error clásico: celebrar un MAE casi 0 sin revisar si se coló una columna derivada del futuro o del propio objetivo.",
        "Error clásico: tocar X_test diez veces para ir ajustando el modelo. La prueba se mira una sola vez al final."
      ]
    },
    {
      id: 2,
      shortTitle: "Regresión Lineal y Residuos",
      title: "Sesión 2 · Regresión Lineal y Diagnóstico de Residuos",
      subtitle: "Cómo leer los coeficientes sin caer en trampas de unidades y cómo los errores te dicen qué variable falta.",
      labId: "lab-poly",
      analogy:
        "Piensa en la cuenta de un restaurante: pagas un monto fijo de entrada (intercepto) más un precio por cada plato (coeficiente por variable). Si al final tu estimación siempre se queda corta los viernes y sábados, tus 'residuos' (lo real menos lo estimado) te están gritando que te faltó agregar una variable de 'fin de semana'.",
      concepts: [
        {
          title: "Lectura de coeficientes",
          text: "Cada coeficiente dice cuánto cambia 'y' cuando esa variable sube en 1 unidad, manteniendo todas las demás variables quietas."
        },
        {
          title: "Trampa de las unidades",
          text: "Un coeficiente pequeño (ej. 0.22 por metro cuadrado) NO significa poca importancia: una tienda puede tener 400 m² (400 × 0.22 = 88), mucho más que una promoción de 0 a 1."
        },
        {
          title: "Variables categóricas (One-Hot)",
          text: "Los modelos no entienden texto como 'La Paz' o 'Santa Cruz'. Se convierten en columnas de 0 y 1. Con drop_first=True se deja una categoría como referencia."
        },
        {
          title: "Residuo = Real − Predicho",
          text: "Es lo que el modelo no logró explicar. Si al graficar los residuos ves un patrón (curva o meses siempre positivos), falta crear una variable o relación no lineal."
        }
      ],
      formula: {
        title: "Ecuación de la Regresión Lineal",
        parts: [
          { sym: "ŷ", title: "Predicción (y sombrero)", desc: "El valor numérico que estima el modelo para una fila." },
          { op: "=" },
          { sym: "b₀", title: "Intercepto (punto de partida)", desc: "Valor base cuando todas las variables X valen cero." },
          { op: "+" },
          { sym: "b₁ · x₁", title: "Peso × Variable 1", desc: "b₁ es cuánto sube o baja la predicción por cada unidad extra de x₁. Si b₁ es negativo (ej. competidores), al subir x₁ la predicción baja." },
          { op: "+" },
          { sym: "b₂ · x₂ + ...", title: "Resto de variables", desc: "Se suman todos los aportes, incluyendo dummies (0/1), interacciones (x₁·x₂) o términos al cuadrado (x²)." }
        ],
        example:
          "Ejemplo: Ventas = 40 + 0.22·superficie + 3.5·empleados − 6.0·competidores. Si agregas 1 competidor cerca, manteniendo igual superficie y empleados, las ventas esperadas bajan 6.0 miles de Bs."
      },
      code: [
        {
          line: "df_d = pd.get_dummies(df, columns=['ciudad'], drop_first=True, dtype=int)",
          title: "Convertir texto en columnas 0 y 1",
          desc: "Crea una columna binaria por cada ciudad. drop_first=True elimina una ciudad (ej. Cochabamba) que queda como punto de comparación.",
          whatIf: "Si ves coef(ciudad_Santa Cruz) = +17, significa que Santa Cruz vende 17 unidades más que Cochabamba (la referencia) a igualdad del resto."
        },
        {
          line: "res = y_test - pred",
          title: "Calcular los residuos",
          desc: "Si res > 0, el modelo se quedó corto (subestimó). Si res < 0, el modelo exageró (sobrestimó).",
          whatIf: "Graficar res.groupby(mes).mean() descubre al instante si noviembre y diciembre tienen un salto que la columna 'mes' lineal no captó."
        },
        {
          line: "df_d['fin_de_anio'] = df_d['mes'].isin([11, 12]).astype(int)",
          title: "Crear variable guiada por los residuos",
          desc: "Crea un 1 si es noviembre o diciembre y 0 en los demás meses. Es ingeniería de variables basada en evidencia.",
          whatIf: "Toda variable nueva solo se queda en el modelo si realmente baja el error fuera del entrenamiento."
        },
        {
          line: "df_d['promo_x_scz'] = df_d['promocion'] * df_d['ciudad_Santa Cruz']",
          title: "Interacción entre dos variables",
          desc: "Permite que una promoción tenga un efecto distinto en Santa Cruz que en otras ciudades.",
          whatIf: "Si no baja el error, se quita: a igual error, siempre gana el modelo más simple (parsimonia)."
        }
      ],
      traps: [
        "Comparar coeficientes crudos de variables con distinta unidad (metros cuadrados vs. sí/no) para decir 'cuál importa más'.",
        "Meter la columna 'mes' (1 a 12) esperando que el modelo entienda saltos bruscos de temporada: una recta obliga a crecer parejo todo el año."
      ]
    },
    {
      id: 3,
      shortTitle: "Preprocesamiento y Pipelines",
      title: "Sesión 3 · Datos Sucios, Escalado y Pipelines Anti-Fuga",
      subtitle: "Qué se limpia antes de partir, qué debe aprenderse solo en entrenamiento y cómo empaquetar todo en un solo archivo.",
      labId: "lab-knn",
      analogy:
        "Un Pipeline es como una línea de ensamblaje sellada: entran los datos crudos por un lado (pueden venir con huecos o categorías nuevas), la máquina les rellena huecos, los pone en la misma escala, los traduce a números y entrega la predicción al final, sin que tú puedas equivocarte ni filtrar datos de la prueba.",
      concepts: [
        {
          title: "Reglas vs. Aprendido",
          text: "Reglas fijas (quitar espacios, 'Sí'->1, marcar superficie > 1000 como NaN) van ANTES de dividir. Lo que calcula estadísticas (mediana, media, desvío, lista de categorías) va DESPUÉS, solo con entrenamiento."
        },
        {
          title: "SimpleImputer",
          text: "Rellena datos faltantes (NaN) usando la mediana (más segura ante extremos) o una constante como 'Sin dato' en texto."
        },
        {
          title: "StandardScaler",
          text: "Convierte cada variable numérica para que tenga promedio 0 y desviación estándar 1. Así todas hablan en la misma escala."
        },
        {
          title: "ColumnTransformer + joblib",
          text: "ColumnTransformer aplica una receta a columnas numéricas y otra a texto. joblib.dump() guarda todo el Pipeline en un archivo reutilizable."
        }
      ],
      formula: {
        title: "Estandarización (StandardScaler) — Poner todas las variables en la misma escala",
        parts: [
          { sym: "z", title: "Valor estandarizado", desc: "Dice a cuántas desviaciones estándar está ese dato por encima o por debajo del promedio. Vale 0 si está justo en el promedio." },
          { op: "=" },
          { sym: "( x − μ )", title: "Distancia al promedio (μ)", desc: "Restas el valor original (x) menos el promedio aprendido SOLO en entrenamiento (μ)." },
          { op: "÷" },
          { sym: "σ", title: "Desviación estándar (σ)", desc: "Divides por qué tan dispersos están los datos de entrenamiento (σ). Así desaparecen las unidades originales (Bs, m², años)." }
        ],
        example:
          "Ejemplo: si la superficie promedio de entrenamiento es μ = 300 m² con desviación σ = 100 m², una tienda de 450 m² pasa a z = (450 − 300) / 100 = +1.5. Ahora su coeficiente en la regresión mide el cambio por '1 desvío estándar' y sí se puede comparar con otras numéricas."
      },
      code: [
        {
          line: "d['ciudad'] = d['ciudad'].str.strip().str.title()",
          title: "Limpieza por regla fija (antes de partir)",
          desc: "Quita espacios sobrantes y unifica 'la paz', 'LA PAZ ' y 'La Paz' en una sola forma. No aprende nada de otras filas.",
          whatIf: "Sin esto, el modelo creería que 'la paz' y 'LA PAZ ' son dos ciudades completamente diferentes."
        },
        {
          line: "('num', Pipeline([('imp', SimpleImputer(strategy='median')), ('esc', StandardScaler())]), num)",
          title: "Receta para columnas numéricas",
          desc: "Primero rellena huecos con la mediana de entrenamiento y luego estandariza. El orden importa: StandardScaler falla si hay huecos.",
          whatIf: "Si activas add_indicator=True en SimpleImputer, crea una columna extra avisando dónde faltaba el dato."
        },
        {
          line: "OneHotEncoder(drop='first', handle_unknown='ignore', sparse_output=False)",
          title: "Codificador seguro para categorías",
          desc: "Convierte texto a 0/1 aprendiendo las categorías solo del entrenamiento. handle_unknown='ignore' evita errores si mañana llega una ciudad nueva (ej. Sucre).",
          whatIf: "Sin handle_unknown='ignore', el modelo en producción se caería con un error apenas aparezca una categoría nueva."
        },
        {
          line: "pipe = Pipeline([('pre', pre), ('modelo', LinearRegression())])",
          title: "Unir preprocesamiento y modelo",
          desc: "Al llamar pipe.fit(X_train, y_train) aprende todo solo en entrenamiento. Al llamar pipe.predict(X_test) transforma y predice en un paso.",
          whatIf: "También funciona dentro de cross_val_score: en cada vuelta re-aprende medianas y medias sin fugas."
        },
        {
          line: "joblib.dump(pipe, 'pipeline_ventas.joblib')",
          title: "Guardar todo en un solo archivo",
          desc: "Guarda las medianas, las medias, las categorías y los pesos del modelo juntos. Quien lo cargue solo necesita llamar .predict().",
          whatIf: "No necesitas volver a entrenar ni recordar qué transformaciones hiciste."
        }
      ],
      traps: [
        "Calcular StandardScaler().fit_transform(X) sobre toda la tabla antes de train_test_split: eso filtra información de la prueba.",
        "Mezclar en la comparación de coeficientes variables estandarizadas con variables binarias (0/1) sin recordar que tienen distinta escala."
      ]
    },
    {
      id: 4,
      shortTitle: "Sobreajuste, CV y Regularización",
      title: "Sesión 4 · Sobreajuste, Validación Cruzada, Ridge, Lasso y Elastic Net",
      subtitle: "Cómo detectar cuándo un modelo memoriza el ruido y cómo frenarlo penalizando pesos grandes.",
      labId: "lab-reg",
      analogy:
        "Imagina estudiar para un examen memorizando el orden exacto de las preguntas de un simulacro: sacas 100 en ese simulacro (entrenamiento), pero repruebas el examen real (validación). La regularización es como ponerle un presupuesto limitado a los pesos del modelo para obligarlo a concentrarse solo en lo que realmente sirve.",
      concepts: [
        {
          title: "Sobreajuste (Overfitting)",
          text: "El error de entrenamiento baja muchísimo, pero el error en datos nuevos sube. La señal clave es una brecha grande entre entrenamiento y validación."
        },
        {
          title: "Validación Cruzada (K-Fold)",
          text: "Parte el entrenamiento en 5 trozos: entrena con 4 y evalúa en el 5º, rotando 5 veces. Da un promedio mucho más confiable sin tocar X_test."
        },
        {
          title: "Ridge (L2) vs. Lasso (L1)",
          text: "Ridge achica todos los coeficientes suavemente (ninguno llega a 0). Lasso puede llevar coeficientes inútiles exactamente a 0 (selecciona variables)."
        },
        {
          title: "Elastic Net (L1 + L2)",
          text: "Mezcla ambos frenos con el parámetro l1_ratio. Muy útil cuando hay ruido y además variables parecidas entre sí."
        }
      ],
      formula: {
        title: "Función objetivo con Regularización (Ridge y Lasso)",
        parts: [
          { sym: "Error(y, ŷ)", title: "Error en entrenamiento", desc: "Lo que la regresión normal intenta hacer lo más pequeño posible (suma de errores al cuadrado)." },
          { op: "+" },
          { sym: "α", title: "Alpha (fuerza del freno)", desc: "Hiperparámetro que eliges por validación cruzada. Si α = 0, es regresión normal (sin freno). Si α es enorme, aplasta todos los pesos a 0 (subajuste)." },
          { op: "·" },
          { sym: "Σ bⱼ² (Ridge)  ó  Σ |bⱼ| (Lasso)", title: "Penalización sobre los pesos", desc: "Si el modelo usa pesos grandes para perseguir el ruido, paga una multa. Elevar al cuadrado (L2/Ridge) los achica todos; valor absoluto (L1/Lasso) apaga por completo las variables inútiles." }
        ],
        example:
          "Ejemplo: tienes 49 variables, pero 40 son puro ruido. Una regresión normal les inventa pesos a las 40 para bajar el error en entrenamiento y fracasa en validación. Lasso sube α hasta que las 40 de ruido quedan en 0.00 y deja vivas solo las 7 variables útiles."
      },
      code: [
        {
          line: "cv = KFold(n_splits=5, shuffle=True, random_state=42)",
          title: "Definir validación cruzada de 5 vueltas",
          desc: "shuffle=True mezcla las filas antes de dividir en 5 bloques iguales (usar solo si no hay orden temporal ni grupos repetidos).",
          whatIf: "Se aplica SIEMPRE sobre X_train, nunca sobre el archivo completo con X_test."
        },
        {
          line: "r = cross_validate(modelo, X_train, y_train, cv=cv, scoring='neg_mean_absolute_error', return_train_score=True)",
          title: "Medir entrenamiento y validación en las 5 vueltas",
          desc: "scikit-learn devuelve el MAE con signo negativo porque internamente siempre busca maximizar puntajes; basta multiplicar por -1.",
          whatIf: "return_train_score=True es clave para ver la brecha entre entrenamiento y validación."
        },
        {
          line: "ridge = Pipeline([('esc', StandardScaler()), ('modelo', RidgeCV(alphas=np.logspace(-2, 4, 60), cv=cv))])",
          title: "Ridge eligiendo alpha automáticamente",
          desc: "Prueba 60 valores de alpha desde 0.01 hasta 10,000 en escala logarítmica y elige el mejor por validación cruzada interna.",
          whatIf: "SIN StandardScaler antes de Ridge/Lasso, la penalización castiga injustamente según las unidades y el modelo falla."
        },
        {
          line: "lasso = Pipeline([('esc', StandardScaler()), ('modelo', LassoCV(cv=cv, alphas=60, max_iter=20000))])",
          title: "Lasso como selector automático",
          desc: "Encuentra el mejor alpha y deja en cero las columnas que no aportan. max_iter alto evita avisos de convergencia.",
          whatIf: "Luego puedes ver qué columnas sobrevivieron filtrando coef != 0."
        }
      ],
      traps: [
        "Aplicar Ridge, Lasso o Elastic Net SIN escalar las variables numéricas: el alpha elegido se distorsiona por completo.",
        "Elegir el modelo que tuvo menor error en entrenamiento en lugar de mirar el de validación cruzada."
      ]
    },
    {
      id: 5,
      shortTitle: "Regresión Logística y Métricas",
      title: "Sesión 5 · Regresión Logística y Matriz de Confusión",
      subtitle: "Cómo pasar de números a probabilidades entre 0 y 1, por qué la exactitud engaña y cómo leer los Odds Ratios.",
      labId: "lab-threshold",
      analogy:
        "Si solo 1 de cada 10 clientes se da de baja, un portero que siempre dice 'nadie se va' acierta el 90 % de las veces... ¡pero no detiene ni una sola fuga! Por eso en clasificación no basta mirar el porcentaje de aciertos (exactitud): hay que separar cuántos de los que sí se iban atrapaste (sensibilidad) y cuántas falsas alarmas diste (precisión).",
      concepts: [
        {
          title: "Probabilidad vs. Decisión",
          text: "La regresión logística NO dice directamente 'sí/no': calcula una probabilidad (ej. 0.73). Luego tú decides un umbral (por defecto 0.5) para actuar."
        },
        {
          title: "VP, FP, FN, VN",
          text: "VP: predije sí y era sí. FP (falsa alarma): predije sí y era no. FN (se escapó): predije no y era sí. VN: predije no y era no."
        },
        {
          title: "Precisión vs. Sensibilidad (Recall)",
          text: "Precisión = de los que marqué, cuántos acerté (evitar llamadas inútiles). Sensibilidad = de todos los reales, cuántos atrapé (evitar perder clientes)."
        },
        {
          title: "Partición estratificada",
          text: "En clasificación siempre se usa stratify=y y StratifiedKFold para que cada trozo tenga exactamente el mismo % de casos positivos."
        }
      ],
      formula: {
        title: "Función Sigmoide y Razón de Odds (Odds Ratio)",
        parts: [
          { sym: "p", title: "Probabilidad predicha (0 a 1)", desc: "La sigmoide aplasta cualquier número z (desde −∞ hasta +∞) para que siempre quede entre 0 y 1." },
          { op: "=" },
          { sym: "1 / (1 + e⁻ᶻ)", title: "Curva en S (Sigmoide)", desc: "Cuando z = 0, p = 0.50. Cuando z es muy positivo, p se acerca a 1. Cuando z es muy negativo, p se acerca a 0." },
          { op: "  |  " },
          { sym: "Odds = p / (1 − p)", title: "Odds (ventaja / momios)", desc: "Cuántas veces es más probable que ocurra el evento frente a que no ocurra. Si p = 0.75, odds = 0.75 / 0.25 = 3 (3 a 1)." },
          { op: "  |  " },
          { sym: "OR = eᵇ", title: "Razón de Odds (exp del coeficiente)", desc: "Indica por cuánto se multiplican las odds al subir esa variable en 1 unidad (o 1 desvío estándar). OR > 1 aumenta riesgo; OR < 1 lo reduce." }
        ],
        example:
          "Ejemplo: si un cliente tiene p = 0.20 de irse, sus odds son 0.20/0.80 = 0.25. Si tener contrato mensual tiene OR = 3.0 (b = +1.10), sus odds se multiplican por 3 -> 0.75, lo que sube su probabilidad a 0.75 / (1 + 0.75) = 0.43."
      },
      code: [
        {
          line: "X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=42)",
          title: "Dividir conservando la proporción de clases",
          desc: "stratify=y garantiza que si el 20 % se da de baja en total, haya exactamente 20 % en train y 20 % en test.",
          whatIf: "Sin stratify=y en datasets pequeños y desbalanceados, podrías quedarte con muy pocos positivos en la prueba."
        },
        {
          line: "probs = logit.predict_proba(X_test)[:, 1]",
          title: "Pedir la probabilidad de la clase 1",
          desc: "predict_proba devuelve dos columnas: [prob_clase_0, prob_clase_1]. Con [:, 1] tomamos solo la probabilidad del evento que nos interesa.",
          whatIf: "Si usas .predict(), scikit-learn corta automáticamente en 0.5 y pierdes el control del umbral."
        },
        {
          line: "razon_odds = np.exp(logit['modelo'].coef_[0])",
          title: "Traducir coeficientes a Odds Ratios",
          desc: "Aplica la exponencial a los coeficientes para leerlos como multiplicadores de riesgo.",
          whatIf: "Un coeficiente 0 equivale a OR = 1.0 (la variable no cambia el riesgo)."
        },
        {
          line: "LogisticRegression(max_iter=1000, class_weight='balanced')",
          title: "Dar más peso a la clase poco frecuente",
          desc: "Castiga más equivocarse en los casos minoritarios, subiendo la sensibilidad (recall) pero bajando la precisión.",
          whatIf: "Cuidado: class_weight='balanced' descalibra las probabilidades (ver Sesión 6)."
        }
      ],
      traps: [
        "Mirar solo 'accuracy' (exactitud) cuando una clase es minoritaria: un modelo que no detecta nada puede tener 90 % de exactitud.",
        "Confundir F1 con la mejor decisión de negocio: F1 trata igual a los falsos positivos y falsos negativos, pero en la vida real cuestan distinto."
      ]
    },
    {
      id: 6,
      shortTitle: "Umbrales, ROC, Calibración y Costos",
      title: "Sesión 6 · Del Puntaje a la Decisión: ROC, Desbalance y Dinero",
      subtitle: "Cómo evaluar un clasificador sin fijar umbral, cuándo confiar en su probabilidad y cómo fijar el corte que más dinero gana.",
      labId: "lab-threshold",
      analogy:
        "En un banco, aprobar un crédito a alguien que no paga cuesta 8,000 Bs, mientras que rechazar a un buen cliente solo hace perder 1,500 Bs de ganancia. No tiene sentido esperar a estar 50 % seguro de que caerá en mora para rechazarlo: basta con que el riesgo supere el 16 % para que ya no convenga prestarle.",
      concepts: [
        {
          title: "Curva ROC y AUC",
          text: "Mide qué tan bien el modelo ordena a los positivos arriba de los negativos, sin importar el umbral. AUC = 0.5 es lanzar una moneda; 1.0 es orden perfecto."
        },
        {
          title: "Curva Precisión-Recall (AP)",
          text: "Con clases muy desbalanceadas la ROC puede verse demasiado optimista. Precisión-Recall mira solo la clase de interés; su azar es la tasa real de positivos."
        },
        {
          title: "Calibración y Brier Score",
          text: "Un modelo está calibrado si de los casos a los que asigna 20 % de riesgo, realmente falla cerca del 20 %. El Brier Score mide ese error (menor es mejor)."
        },
        {
          title: "SMOTE dentro del Pipeline",
          text: "SMOTE inventa casos sintéticos de la clase minoritaria. Si lo aplicas ANTES de la validación cruzada, copias pistas entre train y validación (fuga enorme)."
        }
      ],
      formula: {
        title: "Umbral Óptimo por Costos (con probabilidades calibradas)",
        parts: [
          { sym: "t*", title: "Umbral óptimo de decisión", desc: "Si la probabilidad predicha de riesgo supera t*, conviene rechazar o intervenir." },
          { op: "=" },
          { sym: "Costo_FP", title: "Costo de Falso Positivo", desc: "Lo que pierdes si actúas por falsa alarma (ej. dejar de ganar 1,500 Bs al rechazar a un buen pagador)." },
          { op: "÷" },
          { sym: "( Costo_FP + Costo_FN )", title: "Suma de ambos costos", desc: "Costo_FN es lo que pierdes si NO detectas un caso real (ej. perder 8,000 Bs al aprobar a un moroso)." }
        ],
        example:
          "Ejemplo real del curso: Costo_FP = 1,500 Bs y Costo_FN = 8,000 Bs. Umbral teórico t* = 1500 / (1500 + 8000) = 0.158 (~16 %). Si el margen sube a 3,000 Bs, t* sube a 3000 / (3000 + 8000) = 0.273 (rechazas menos porque cada buen cliente vale más)."
      },
      code: [
        {
          line: "oof = cross_val_predict(logit, X_train, y_train, cv=cv, method='predict_proba')[:, 1]",
          title: "Probabilidades fuera de bolsa (OOF)",
          desc: "Genera una probabilidad honesta para cada fila de X_train usando un modelo que no vio esa fila. Sirve para buscar el mejor umbral SIN tocar X_test.",
          whatIf: "Elegir el umbral sobre X_test sería hacer trampa y sobreestimar tus ganancias futuras."
        },
        {
          line: "brier = brier_score_loss(y_train, oof)",
          title: "Medir qué tan creíbles son las probabilidades",
          desc: "Calcula el error cuadrático medio entre las probabilidades predichas y los 0/1 reales. Menor es mejor.",
          whatIf: "Verás que class_weight='balanced' mantiene el AUC casi igual, pero empeora mucho el Brier (descalibra)."
        },
        {
          line: "pipe_smote = ImbPipeline([('pre', pre), ('s', SMOTE(random_state=42)), ('m', LogisticRegression())])",
          title: "SMOTE bien hecho (sin fuga)",
          desc: "ImbPipeline (de imbalanced-learn) aplica SMOTE únicamente al entrenamiento de cada vuelta de la validación cruzada.",
          whatIf: "Si haces SMOTE antes de cross_validate, el AP sube falsamente (ej. de 0.336 a 0.771) porque los pliegues se contaminan."
        },
        {
          line: "t_opt = grilla[utilidades.argmax()]",
          title: "Elegir el umbral de máxima ganancia",
          desc: "Prueba umbrales de 0.02 a 0.80 sobre oof y elige el que genera mayor utilidad en bolivianos; luego ese t_opt fijo se aplica una sola vez en X_test.",
          whatIf: "Siempre compara la utilidad frente a 'aprobar a todos', 'rechazar a todos' y 'umbral 0.5'."
        }
      ],
      traps: [
        "Aplicar SMOTE antes de la validación cruzada: infla artificialmente los resultados y falla en producción.",
        "Usar probabilidades de un modelo con class_weight='balanced' en la fórmula de costos sin recalibrar."
      ]
    },
    {
      id: 7,
      shortTitle: "k-NN, Naive Bayes y SVM",
      title: "Sesión 7 · Tres Familias Distintas: k-NN, Naive Bayes y SVM",
      subtitle: "Cómo predicen por parecido, por regla de Bayes o buscando la calle más ancha, y cuándo conviene cada una.",
      labId: "lab-knn",
      analogy:
        "Para adivinar si un alumno aprobará: k-NN pregunta a sus 'k' compañeros más parecidos y vota; Naive Bayes calcula por separado qué tan típico es su perfil en aprobados vs. reprobados (asumiendo que sus hábitos no se relacionan); y SVM traza la calle más ancha posible separando ambos grupos.",
      concepts: [
        {
          title: "k-NN (Vecinos más cercanos)",
          text: "Guarda todos los datos y al predecir busca los k más cercanos por distancia. Exige ESCALAR siempre y es lento al predecir."
        },
        {
          title: "Naive Bayes (GaussianNB)",
          text: "Solo calcula medias y varianzas por clase: rapidísimo. Como asume variables independientes, cuenta doble la evidencia correlacionada y da probabilidades extremas (mal calibradas)."
        },
        {
          title: "SVM (Vectores de soporte)",
          text: "Busca la frontera con el margen más ancho. Kernel 'linear' traza una recta; kernel 'rbf' dibuja curvas. Exige ESCALAR y se vuelve lento con muchos datos."
        },
        {
          title: "Comparación justa",
          text: "Todas las familias se comparan con el mismo Pipeline, los mismos pliegues de CV, las mismas métricas (AUC y AP) y midiendo tiempos de ajuste y predicción."
        }
      ],
      formula: {
        title: "Distancia Euclidiana (k-NN) y Kernel RBF (SVM)",
        parts: [
          { sym: "d(a, b) = √Σ(aⱼ − bⱼ)²", title: "Distancia entre dos personas (k-NN)", desc: "Suma las diferencias al cuadrado en cada columna. Si una columna está en miles (salario) y otra en 0/1, el salario aplasta al resto si no escalas." },
          { op: "  |  " },
          { sym: "k", title: "Número de vecinos (k-NN)", desc: "k = 1 memoriza el ruido (AUC train = 1.0, sobreajuste). k gigante promedia casi a todos (subajuste)." },
          { op: "  |  " },
          { sym: "C y gamma (SVM)", title: "Control de frontera en SVM", desc: "C grande castiga cualquier error (margen estrecho, sobreajusta). gamma grande en RBF crea islas muy cerradas alrededor de cada punto (sobreajusta más aún)." }
        ],
        example:
          "Ejemplo en k-NN: con cargo mensual en Bs [15–130] y soporte técnico [0–1] sin escalar, la distancia casi ignora el soporte técnico (AUC = 0.667). Al escalar con StandardScaler, ambas variables pesan parejo y el AUC salta a 0.735."
      },
      code: [
        {
          line: "KNeighborsClassifier(n_neighbors=41)",
          title: "k-NN con k elegido en validación",
          desc: "Busca los 41 perfiles más cercanos (ya escalados) y promedia cuántos se fueron para dar una probabilidad.",
          whatIf: "Con n_neighbors=1 el AUC de entrenamiento es 1.000 porque el vecino más cercano de cada dato es él mismo."
        },
        {
          line: "GaussianNB()",
          title: "Naive Bayes Gaussiano",
          desc: "Aprende las probabilidades previas (class_prior_) y el promedio de cada columna por clase (theta_) en milisegundos.",
          whatIf: "Sirve para ordenar rápidamente o como baseline, pero NO confíes en sus probabilidades crudas (alto Brier)."
        },
        {
          line: "SVC(kernel='rbf', C=1, gamma='scale')",
          title: "SVM con frontera curva (RBF)",
          desc: "Captura interacciones no lineales. Por defecto no tiene predict_proba: usa decision_function para ordenar casos.",
          whatIf: "Si subes ambos a C=10 y gamma=1, la brecha entre entrenamiento y validación se dispara (~0.36)."
        },
        {
          line: "r = cross_validate(pipe, X_train, y_train, cv=cv, scoring=['roc_auc', 'average_precision'], return_train_score=True)",
          title: "Comparar todas las familias igual",
          desc: "Además del desempeño, cross_validate registra fit_time y score_time para ver si el modelo sirve en tiempo real.",
          whatIf: "Con cientos de miles de filas (como tu proyecto PulseAI), SVM y k-NN son demasiado lentos y se descartan justificadamente."
        }
      ],
      traps: [
        "Entrenar k-NN o SVM sin escalar: cambiar de bolivianos a dólares altera por completo los resultados.",
        "Elegir un modelo complejo que gana por 0.001 de AUC cuando la regresión logística es mucho más rápida, calibrada e interpretable."
      ]
    },
    {
      id: 8,
      shortTitle: "Árboles y Random Forest",
      title: "Sesión 8 · Árboles de Decisión, Random Forest e Importancia Real",
      subtitle: "Cómo el árbol hace preguntas de sí/no, por qué un bosque corrige su inestabilidad y la trampa de la importancia de variables.",
      labId: "lab-tree",
      analogy:
        "Un árbol de decisión es el juego de 'Adivina Quién': hace preguntas en cascada hasta separar a los clientes. El problema es que un solo árbol es muy nervioso y memoriza casos raros. Random Forest resuelve esto armando un comité de 300 árboles distintos (cada uno mira una muestra al azar y preguntas distintas) y promediando su voto.",
      concepts: [
        {
          title: "No necesitan escalado",
          text: "Preguntar '¿cargo > 70 Bs?' da el mismo corte si la columna está en Bs, dólares o estandarizada. Los árboles son invariantes a escalas."
        },
        {
          title: "Poda (control del árbol)",
          text: "Un árbol sin límite llega a AUC = 1.0 en entrenamiento (memoriza todo). Se controla con max_depth (niveles máximos) y min_samples_leaf (casos mínimos por hoja)."
        },
        {
          title: "Random Forest y OOB",
          text: "Promedia árboles entrenados con muestras bootstrap y max_features al azar. Más árboles NO sobreajustan. Además, el tercio de datos que cada árbol no vio da una validación gratis (Out-of-Bag)."
        },
        {
          title: "Trampa de feature_importances_",
          text: "La importancia por impureza se mide en entrenamiento y engaña inflando variables continuas o IDs de puro ruido. Usa SIEMPRE permutation_importance en datos nuevos."
        }
      ],
      formula: {
        title: "Índice de Impureza de Gini — ¿Qué tan mezclada está una caja?",
        parts: [
          { sym: "Gini(p)", title: "Impureza de Gini", desc: "Vale 0.0 si todos en la hoja son de la misma clase (caja pura). Vale 0.5 si es mitad y mitad (máxima mezcla)." },
          { op: "=" },
          { sym: "1 − p² − (1 − p)²", title: "Fórmula de mezcla", desc: "p es la proporción de clase 1 en ese grupo. El árbol prueba muchos cortes y elige la pregunta que más baja el promedio ponderado de Gini entre las dos ramas." }
        ],
        example:
          "Ejemplo a mano: si en un grupo hay 50 % fuga (p = 0.5), Gini = 1 − 0.25 − 0.25 = 0.50 (muy mezclado). Si tras preguntar '¿contrato mensual?' una rama queda con 10 % fuga (p = 0.1), su Gini baja a 1 − 0.01 − 0.81 = 0.18 (mucho más limpia)."
      },
      code: [
        {
          line: "DecisionTreeClassifier(max_depth=4, min_samples_leaf=20, random_state=42)",
          title: "Árbol podado e interpretable",
          desc: "Limita a 4 preguntas seguidas y exige al menos 20 casos en cada hoja final para evitar reglas basadas en 1 solo cliente.",
          whatIf: "Si dejas max_depth=None y min_samples_leaf=1, el árbol memoriza el 100 % del entrenamiento y se desploma en validación."
        },
        {
          line: "print(export_text(arbol, feature_names=nombres))",
          title: "Leer el árbol como reglas de negocio",
          desc: "Imprime las reglas de sí/no en texto claro que el área comercial puede leer directamente.",
          whatIf: "Para leer umbrales reales (ej. 'cargo > 55 Bs' en vez de 'cargo > 0.32'), ajusta el árbol explicativo sin StandardScaler."
        },
        {
          line: "RandomForestClassifier(n_estimators=400, min_samples_leaf=5, max_features='sqrt', oob_score=True, n_jobs=-1)",
          title: "Bosque aleatorio con validación gratis OOB",
          desc: "Entrena 400 árboles en paralelo (n_jobs=-1 usa todos los núcleos). max_features='sqrt' diversifica los árboles; oob_score=True calcula validación sin CV.",
          whatIf: "Poner max_features=1.0 mira todas las variables siempre: los árboles se parecen demasiado y el bosque rinde peor."
        },
        {
          line: "perm = permutation_importance(modelo, X_val, y_val, scoring='roc_auc', n_repeats=10)",
          title: "Medir importancia honesta por permutación",
          desc: "Mezcla al azar una columna en datos no vistos y mide cuánto cae el desempeño. Si es ruido puro, la caída es ~0.",
          whatIf: "En clase viste cómo 'ruido' y 'ruido_id' engañaron a feature_importances_ subiendo al top, mientras permutación los dejó en 0."
        }
      ],
      traps: [
        "Creer que aumentar n_estimators en Random Forest causa sobreajuste: al contrario, estabiliza el promedio.",
        "Presentar al negocio la tabla de feature_importances_ sin confirmarla con permutation_importance en validación."
      ]
    },
    {
      id: 9,
      shortTitle: "Boosting: GB, XGBoost y LightGBM",
      title: "Sesión 9 · Boosting: Aprender Corrigiendo los Errores Anteriores",
      subtitle: "La diferencia clave con Random Forest, la pareja tasa de aprendizaje + árboles, y cómo la parada temprana evita memorizar.",
      labId: "lab-boost",
      analogy:
        "Random Forest es como pedirle a 100 médicos independientes su diagnóstico y promediar. Boosting es un equipo en posta: el primer médico da un diagnóstico básico, el segundo revisa SOLO en qué se equivocó el primero y lo corrige un poquito, el tercero corrige lo que aún queda mal, y así sucesivamente. Por eso es tan potente, pero si sigue demasiado tiempo empieza a 'inventar' síntomas (sobreajuste).",
      concepts: [
        {
          title: "Secuencial vs. Paralelo",
          text: "En Bagging (RF) los árboles son independientes y más árboles no sobreajustan. En Boosting cada árbol corrige al anterior y MÁS ÁRBOLES SÍ SOBREAJUSTAN."
        },
        {
          title: "learning_rate y n_estimators",
          text: "Van siempre en pareja: una tasa de aprendizaje chica da pasos finos y necesita más árboles; una tasa alta llega rápido pero se pasa de la raya pronto."
        },
        {
          title: "Parada temprana (Early Stopping)",
          text: "Pones un tope alto (ej. 2000 árboles) y vigilas un conjunto de validación interno (NO la prueba). Si pasan 50 rondas sin mejorar, frena y guarda el mejor punto."
        },
        {
          title: "XGBoost vs. LightGBM",
          text: "XGBoost crece por niveles (max_depth); LightGBM crece por la hoja más útil (num_leaves) usando bins, por eso es rapidísimo en bases grandes. Ambos manejan nulos y categorías de forma nativa."
        }
      ],
      formula: {
        title: "Regla de actualización de Gradient Boosting paso a paso",
        parts: [
          { sym: "Fₘ(x)", title: "Predicción acumulada en el paso m", desc: "Es la suma de todos los pequeños árboles entrenados hasta ese momento." },
          { op: "=" },
          { sym: "Fₘ₋₁(x)", title: "Predicción anterior", desc: "Lo que el modelo llevaba estimado antes de agregar el nuevo árbol." },
          { op: "+" },
          { sym: "η", title: "Tasa de aprendizaje (learning_rate)", desc: "Fracción pequeña (ej. 0.05) para avanzar con cuidado en vez de corregir todo de golpe." },
          { op: "·" },
          { sym: "hₘ(x)", title: "Nuevo árbol pequeño (sobre el residuo)", desc: "Árbol sencillo (ej. profundidad 2 o 3) entrenado para predecir el error (residuo = real − predicción actual) que dejaron los árboles previos." }
        ],
        example:
          "Ejemplo: el modelo empieza prediciendo la tasa base para todos. El árbol 1 detecta dónde se equivocó más y suma solo 5 % (η = 0.05) de esa corrección. El árbol 2 corrige lo que sobró. Al llegar al árbol 115 en validación, el error ya no baja más y la parada temprana frena ahí."
      },
      code: [
        {
          line: "X_fit, X_val, y_fit, y_val = train_test_split(X_train, y_train, test_size=0.25, stratify=y_train)",
          title: "Validación interna para parada temprana",
          desc: "Se saca un trozo DENTRO de X_train para vigilar cuándo detener el boosting. X_test sigue intacto.",
          whatIf: "Si usaras X_test como eval_set, cometerías fuga de información al elegir el número de árboles."
        },
        {
          line: "xg = xgb.XGBClassifier(n_estimators=2000, learning_rate=0.05, max_depth=3, subsample=0.8, colsample_bytree=0.8, eval_metric='auc', early_stopping_rounds=50)",
          title: "Configurar XGBoost regularizado",
          desc: "subsample=0.8 y colsample_bytree=0.8 hacen que cada árbol use solo 80 % de filas y columnas, reduciendo sobreajuste.",
          whatIf: "Sin early_stopping_rounds, entrenaría los 2000 árboles y el error en validación empeoraría."
        },
        {
          line: "lg = lgb.LGBMClassifier(n_estimators=2000, learning_rate=0.05, num_leaves=8, min_child_samples=30, subsample=0.8, subsample_freq=1)",
          title: "Configurar LightGBM",
          desc: "En LightGBM la complejidad se controla con num_leaves (en vez de max_depth) y min_child_samples. Para activar subsample necesita subsample_freq=1.",
          whatIf: "Si pasas columnas con dtype='category', LightGBM las maneja directo sin OneHotEncoder."
        },
        {
          line: "lg.fit(Z_fit, y_fit, eval_set=[(Z_val, y_val)], callbacks=[lgb.early_stopping(50, verbose=False)])",
          title: "Entrenar con parada automática",
          desc: "Guarda el punto óptimo en lg.best_iteration_. Luego usas ese número de árboles para comparar con todos los modelos en CV.",
          whatIf: "Si los datos son pequeños y suaves, boosting puede empatar con logística o Random Forest: en empate, gana el más simple."
        }
      ],
      traps: [
        "Dejar Gradient Boosting / XGBoost / LightGBM sin parada temprana con muchos árboles: a diferencia de Random Forest, aquí sí sobreajusta.",
        "Asumir que XGBoost/LightGBM siempre ganan automáticamente: si el dataset es chico o lineal, la regresión logística puede empatar y ser mucho más simple."
      ]
    },
    {
      id: 10,
      shortTitle: "Afinación y CV Anidada",
      title: "Sesión 10 · Afinar Hiperparámetros (Grilla, Aleatoria, Optuna) y CV Anidada",
      subtitle: "Por qué los valores por defecto engañan, cómo buscar buenas perillas sin perder horas y cómo medir el resultado con honestidad.",
      labId: "lab-tuning",
      analogy:
        "Imagina buscar la mejor receta de café ajustando temperatura, molido y tiempo. La búsqueda en grilla prueba todas las combinaciones posibles en tabla (lento si hay muchas perillas); la aleatoria sortea recetas variadas con el mismo presupuesto; y Optuna prueba unas cuantas al azar y luego se concentra cerca de las tazas que salieron más ricas. Al final, la validación cruzada anidada le da a probar el café ganador a un juez que nunca participó en las pruebas para evitar autoengañarte.",
      concepts: [
        {
          title: "Por defecto ≠ neutro",
          text: "LightGBM por defecto alcanza AUC 0.997 en entrenamiento y solo 0.755 en validación (memoriza y pierde contra logística). Afinar sus perillas lo sube a ~0.79."
        },
        {
          title: "Grilla vs. Aleatoria",
          text: "Grilla crece de forma explosiva (4⁶ = 4,096 combinaciones). Con el mismo presupuesto (27 pruebas), Aleatoria prueba 27 valores distintos de cada perilla y mueve 7 a la vez."
        },
        {
          title: "Optuna (búsqueda inteligente)",
          text: "Aprende de las pruebas anteriores (TPESampler) para enfocarse en la zona prometedora. Suele estabilizarse tras unas 15–30 pruebas."
        },
        {
          title: "Validación Cruzada Anidada",
          text: "El mejor puntaje de una búsqueda siempre es algo optimista por azar. Un bucle externo (que nunca eligió perillas) mide el procedimiento completo con honestidad."
        }
      ],
      formula: {
        title: "Explosión combinatoria de la Grilla vs. Presupuesto fijo",
        parts: [
          { sym: "Total Grilla", title: "Combinaciones en GridSearchCV", desc: "Se multiplican todas las opciones de cada perilla entre sí, y luego por los K pliegues de validación cruzada." },
          { op: "=" },
          { sym: "k₁ × k₂ × ... × kₘ", title: "Producto de opciones", desc: "Con 3 perillas de 3 valores: 3×3×3 = 27. Con 6 perillas de 4 valores: 4⁶ = 4,096 modelos (× 5 vueltas = 20,480 entrenamientos)." },
          { op: "  |  " },
          { sym: "Escala log", title: "Muestreo logarítmico (loguniform)", desc: "En tasas (0.01 a 0.3) o penalizaciones (0.001 a 10), la escala logarítmica dedica la misma atención a valores chicos (0.01–0.03) que a grandes (0.1–0.3)." },
          { op: "  |  " },
          { sym: "Sesgo = S_int − S_ext", title: "Optimismo de la búsqueda", desc: "Lo que ve la búsqueda interna suele ser un poco mayor que la vuelta externa honesta. Reporta siempre la evaluación externa al negocio." }
        ],
        example:
          "Ejemplo real de la sesión: LightGBM con 27 pruebas de búsqueda aleatoria obtuvo 0.792 (vs. 0.755 por defecto). En validación anidada, la búsqueda vio 0.786 en promedio pero la vuelta externa honesta marcó 0.782 ± 0.024. Y al reentrenar con todo el entrenamiento, la prueba final (una sola vez) confirmó 0.805."
      },
      code: [
        {
          line: "busq_grilla = GridSearchCV(modelo_lgb(), {'m__learning_rate': [0.03, 0.1, 0.3], 'm__num_leaves': [4, 8, 16]}, cv=cv, scoring='roc_auc')",
          title: "Búsqueda en grilla dentro de un Pipeline",
          desc: "El prefijo 'm__' indica que esos parámetros pertenecen al paso llamado 'm' dentro del Pipeline. Prueba todas las combinaciones.",
          whatIf: "Si agregas más perillas a la grilla, el tiempo crece exponencialmente."
        },
        {
          line: "busq_azar = RandomizedSearchCV(modelo_lgb(), {'m__learning_rate': loguniform(0.01, 0.3), 'm__num_leaves': randint(3, 33)}, n_iter=27, cv=cv)",
          title: "Búsqueda aleatoria con presupuesto fijo",
          desc: "n_iter=27 fija exactamente 27 pruebas sin importar cuántas perillas pongas. loguniform sortea mejor las tasas de aprendizaje.",
          whatIf: "Con 27 pruebas explora 27 valores distintos de tasa, frente a solo 3 en la grilla."
        },
        {
          line: "estudio = optuna.create_study(direction='maximize', sampler=optuna.samplers.TPESampler(seed=42, n_startup_trials=8))",
          title: "Estudio de Optuna con aprendizaje guiado",
          desc: "Las primeras 8 pruebas son al azar (exploración) y las siguientes 19 buscan cerca de la mejor zona (explotación).",
          whatIf: "La función objetivo devuelve el AUC promedio de validación cruzada en X_train; nunca toca X_test."
        },
        {
          line: "for k, (a, b) in enumerate(externo.split(X_train, y_train)): ... # buscar en 'a', medir en 'b'",
          title: "Validación cruzada anidada (Nested CV)",
          desc: "En cada vuelta externa, toda la búsqueda ocurre dentro de 'a' (bucle interno) y el ganador se evalúa una vez en 'b', que nunca opinó.",
          whatIf: "El modelo final NO sale de la anidada: sale de repetir la búsqueda con todo X_train y evaluarlo una sola vez en X_test."
        }
      ],
      traps: [
        "Reportar al gerente el best_score_ de una búsqueda intensa como si fuera rendimiento garantizado, olvidando el sesgo optimista.",
        "Perseguir mejoras minúsculas (ej. +0.002 de AUC) cuando la variación natural entre vueltas es diez veces más grande (~0.025)."
      ]
    }
  ],

  glossary: [
    { term: "fit(X, y)", cat: "Flujo", plain: "El momento en que el modelo o transformador 'estudia' y aprende parámetros (promedios, medianas, pesos o cortes) usando datos.", ex: "SIEMPRE se llama solo sobre entrenamiento (X_train)." },
    { term: "transform(X)", cat: "Flujo", plain: "Aplica una transformación usando los parámetros que ya se aprendieron en .fit(), sin recalcular nada.", ex: "Ejemplo: restar la media de train a los datos de test." },
    { term: "predict(X)", cat: "Flujo", plain: "Genera la predicción final (un número en regresión o clase 0/1 usando umbral 0.5 en clasificación).", ex: "En clasificación prefieres predict_proba si quieres ajustar umbral." },
    { term: "predict_proba(X)[:, 1]", cat: "Clasificación", plain: "Devuelve la probabilidad estimada (entre 0 y 1) de pertenecer a la clase positiva (1).", ex: "Te permite mover el umbral según el costo del negocio." },
    { term: "train_test_split", cat: "Validación", plain: "Separa tus datos en entrenamiento y prueba antes de aprender cualquier estadística.", ex: "Usa stratify=y en clasificación; corte por fecha si importa el tiempo." },
    { term: "random_state", cat: "Flujo", plain: "Número fijo ('semilla') para que los procesos aleatorios den exactamente el mismo resultado cada vez que corres el notebook.", ex: "SEMILLA = 42 en todas las sesiones." },
    { term: "stratify=y", cat: "Validación", plain: "Obliga a que entrenamiento y prueba conserven exactamente el mismo porcentaje de la clase positiva.", ex: "Indispensable en clasificación con clases desbalanceadas." },
    { term: "KFold / StratifiedKFold", cat: "Validación", plain: "Divide X_train en k bloques (ej. 5) para evaluar el modelo 5 veces y promediar, logrando una medición más estable.", ex: "StratifiedKFold mantiene el balance de clases en cada bloque." },
    { term: "GroupKFold", cat: "Validación", plain: "Validación cruzada que evita que una misma persona/creador aparezca a la vez en entrenamiento y validación.", ex: "Usado en tu proyecto PulseAI agrupando por creator_hash." },
    { term: "cross_validate", cat: "Validación", plain: "Ejecuta la validación cruzada midiendo varias métricas a la vez, tiempos y opcionalmente el puntaje de entrenamiento.", ex: "Con return_train_score=True ves de inmediato si hay sobreajuste." },
    { term: "cross_val_predict", cat: "Validación", plain: "Devuelve las predicciones 'fuera de bolsa' (OOF) de cada fila de entrenamiento sin tocar X_test.", ex: "Se usa en Sesión 6 para elegir el umbral óptimo y curvas ROC/calibración." },
    { term: "SimpleImputer", cat: "Preprocesamiento", plain: "Rellena celdas vacías (NaN) usando la mediana, la media, la moda o un texto fijo como 'Sin dato'.", ex: "add_indicator=True crea una columna extra marcando dónde había huecos." },
    { term: "StandardScaler", cat: "Preprocesamiento", plain: "Reescala columnas numéricas para que tengan media 0 y desviación estándar 1: z = (x - μ) / σ.", ex: "Obligatorio para Ridge, Lasso, Elastic Net, Logística, k-NN y SVM." },
    { term: "OneHotEncoder", cat: "Preprocesamiento", plain: "Convierte columnas de texto en columnas de ceros y unos que los algoritmos pueden entender.", ex: "drop='first' fija una referencia; handle_unknown='ignore' evita errores con categorías nuevas." },
    { term: "ColumnTransformer", cat: "Preprocesamiento", plain: "Aplica recetas distintas a distintos grupos de columnas (una para numéricas, otra para categorías) en un solo bloque.", ex: "remainder='passthrough' deja pasar sin tocar las columnas no listadas." },
    { term: "Pipeline", cat: "Preprocesamiento", plain: "Encadena el preprocesamiento y el modelo en un solo objeto para impedir fugas de información.", ex: "También se guarda completo con joblib.dump()." },
    { term: "ImbPipeline", cat: "Preprocesamiento", plain: "Versión de Pipeline (de imbalanced-learn) que permite incluir SMOTE o submuestreo solo dentro del entrenamiento de cada pliegue.", ex: "Evita la fuga grave de aplicar SMOTE antes de validar." },
    { term: "DummyRegressor / Classifier", cat: "Modelos", plain: "Modelo base tonto que predice siempre la media, la mediana o la clase más frecuente.", ex: "Es el piso mínimo contra el cual se compara cualquier modelo real." },
    { term: "MAE", cat: "Métricas", plain: "Error Absoluto Medio: cuánto falla tu modelo en promedio, en las mismas unidades del objetivo.", ex: "En escala logarítmica (PulseAI), exp(MAE) indica el factor multiplicativo de error." },
    { term: "RMSE", cat: "Métricas", plain: "Raíz del Error Cuadrático Medio: parecido al MAE, pero castiga mucho más los errores grandes.", ex: "Si RMSE es mucho mayor que MAE, tienes algunos fallos extremos grandes." },
    { term: "R2", cat: "Métricas", plain: "Qué porcentaje de la variación total del objetivo logra explicar el modelo frente a predecir siempre el promedio.", ex: "1.0 es perfecto; 0.0 es igual al promedio; negativo es peor que el promedio." },
    { term: "Precision vs. Recall", cat: "Métricas", plain: "Precision: de los casos que marqué como sí, cuántos lo eran (evitar falsas alarmas). Recall (sensibilidad): de todos los sí reales, cuántos atrapé.", ex: "Subir uno suele bajar el otro al mover el umbral." },
    { term: "ROC-AUC", cat: "Métricas", plain: "Probabilidad de que un caso positivo reciba un puntaje mayor que uno negativo (0.5 = azar, 1.0 = perfecto).", ex: "Evalúa capacidad de ordenamiento sin depender de un umbral fijo." },
    { term: "Average Precision (AP)", cat: "Métricas", plain: "Área bajo la curva Precisión-Recall. Mucho más exigente y sincera que ROC cuando la clase positiva es rara.", ex: "Su línea base al azar es igual a la proporción de positivos." },
    { term: "Brier Score", cat: "Métricas", plain: "Mide si las probabilidades predichas son creíbles (calibración). Cuanto más cerca de 0, mejor.", ex: "Naive Bayes y class_weight='balanced' suelen empeorar el Brier." },
    { term: "alpha (Ridge / Lasso)", cat: "Hiperparámetros", plain: "Fuerza del freno sobre el tamaño de los coeficientes. Más grande = modelo más simple y frenado.", ex: "Se elige automáticamente con RidgeCV / LassoCV." },
    { term: "l1_ratio", cat: "Hiperparámetros", plain: "En Elastic Net, qué tanto se parece a Lasso (1.0) vs. Ridge (0.0).", ex: "Valores típicos: [0.2, 0.5, 0.8]." },
    { term: "class_weight='balanced'", cat: "Hiperparámetros", plain: "Le da más importancia a equivocarse en la clase poco frecuente.", ex: "Sube sensibilidad a umbral 0.5, pero descalibra las probabilidades." },
    { term: "n_neighbors (k)", cat: "Hiperparámetros", plain: "En k-NN, cuántos casos históricos parecidos se consultan para votar.", ex: "k=1 memoriza ruido; k muy grande promedia demasiado." },
    { term: "C y gamma (SVM)", cat: "Hiperparámetros", plain: "C controla cuánto castigas errores de margen; gamma (RBF) qué tan local es la curva de separación.", ex: "C alto + gamma alto = sobreajuste severo." },
    { term: "max_depth", cat: "Hiperparámetros", plain: "Cantidad máxima de preguntas encadenadas que puede hacer un árbol de decisión (o cada árbol en XGBoost).", ex: "Sin límite, un árbol solo memoriza el entrenamiento." },
    { term: "min_samples_leaf", cat: "Hiperparámetros", plain: "Cantidad mínima de filas que debe tener cada hoja final del árbol. Excelente forma de podar.", ex: "Evita reglas inventadas a partir de 1 o 2 casos raros." },
    { term: "n_estimators", cat: "Hiperparámetros", plain: "Cantidad de árboles en un bosque (Random Forest) o en una cadena de Boosting.", ex: "En RF más árboles no sobreajustan; en Boosting sí pueden sobreajustar." },
    { term: "max_features", cat: "Hiperparámetros", plain: "Cuántas variables al azar puede mirar cada corte en Random Forest para diversificar los árboles.", ex: "'sqrt' suele superar a 1.0 (mirar todas)." },
    { term: "learning_rate", cat: "Hiperparámetros", plain: "Qué fracción de cada árbol nuevo se suma en Boosting. Tasa baja aprende más fino pero pide más árboles.", ex: "Siempre se combina con parada temprana." },
    { term: "early_stopping", cat: "Hiperparámetros", plain: "Detiene el entrenamiento de XGBoost o LightGBM cuando la validación interna deja de mejorar tras N rondas.", ex: "Te ahorra adivinar n_estimators y evita el sobreajuste." },
    { term: "permutation_importance", cat: "Interpretación", plain: "Desordena una columna en datos no vistos y mide cuánto empeora el modelo. Revela la importancia real.", ex: "Mucho más confiable que feature_importances_ (por impureza)." },
    { term: "GridSearchCV", cat: "Hiperparámetros", plain: "Prueba todas las combinaciones posibles de una tabla fija de hiperparámetros usando validación cruzada.", ex: "Útil con 2–3 perillas; explota en tiempo si agregas muchas." },
    { term: "RandomizedSearchCV", cat: "Hiperparámetros", plain: "Sortea combinaciones al azar dentro de rangos definidos con un presupuesto fijo (n_iter).", ex: "Con el mismo tiempo que la grilla explora muchos más valores y perillas." },
    { term: "loguniform", cat: "Hiperparámetros", plain: "Distribución que sortea valores en escala logarítmica para dar igual cobertura a valores chicos y grandes.", ex: "Clave para learning_rate, reg_lambda, C o alpha." },
    { term: "Optuna (TPESampler)", cat: "Hiperparámetros", plain: "Librería de optimización inteligente que aprende de las pruebas anteriores para concentrarse en la mejor zona.", ex: "n_startup_trials define cuántas pruebas iniciales son al azar." },
    { term: "Validación Cruzada Anidada", cat: "Validación", plain: "Un bucle externo mide de forma honesta mientras un bucle interno realiza la búsqueda de hiperparámetros.", ex: "Revela cuánto del mejor puntaje interno era optimismo por azar." }
  ],

  quizzes: [
    { s: 1, q: "¿Cuál es la señal más clara de que se coló una fuga de información (data leakage)?", opts: ["El modelo tarda mucho en entrenar", "El error es sospechosamente cercano a cero o casi perfecto", "El MAE del modelo real es peor que el baseline", "Hay valores faltantes en algunas columnas"], ans: 1, exp: "Un resultado demasiado bueno para ser cierto suele indicar que entró una pista derivada del futuro o del propio objetivo." },
    { s: 1, q: "¿Para qué sirve entrenar un DummyRegressor o DummyClassifier al inicio?", opts: ["Para reemplazar al modelo final", "Para limpiar valores nulos", "Para tener un piso mínimo de referencia contra el cual medir mejoras reales", "Para acelerar la validación cruzada"], ans: 2, exp: "Sin un modelo base no sabes si tu error es bueno o si simplemente equivale a predecir siempre el promedio." },
    { s: 1, q: "¿Cuántas veces se debe evaluar el conjunto de prueba (X_test)?", opts: ["Una sola vez al final, con el modelo ya elegido", "Después de cada cambio de hiperparámetro", "Antes de hacer la limpieza de datos", "Cinco veces en validación cruzada"], ans: 0, exp: "La prueba simula datos futuros desconocidos; usarla para decidir sobreajusta tus decisiones a esa muestra." },

    { s: 2, q: "En una regresión lineal sin escalar, superficie_m2 tiene coeficiente 0.22 y promocion tiene 22.0. ¿Significa que la superficie importa menos?", opts: ["Sí, 22 es cien veces más grande que 0.22", "No, porque tienen unidades distintas: superficie varía en cientos de m² y promocion solo entre 0 y 1", "Sí, siempre gana el coeficiente mayor", "Solo si R2 es mayor a 0.8"], ans: 1, exp: "El coeficiente depende de la unidad de la variable. Para comparar pesos entre numéricas hay que estandarizarlas." },
    { s: 2, q: "¿Qué te indica observar residuos sistemáticamente positivos en noviembre y diciembre?", opts: ["Que el modelo no tiene error", "Que el modelo subestima sistemáticamente esos meses y falta una variable de temporada", "Que hay que borrar noviembre y diciembre", "Que la regresión es de clasificación"], ans: 1, exp: "Residuo = real − predicho > 0 significa que las ventas reales fueron mayores a lo predicho; falta capturar el salto estacional." },
    { s: 2, q: "Al crear columnas One-Hot con drop_first=True para 'ciudad', ¿qué pasa con la ciudad eliminada?", opts: ["Se borran sus filas del dataset", "Queda como categoría de referencia frente a la cual se leen los coeficientes de las demás ciudades", "El modelo no puede predecir esa ciudad", "Se convierte en valor nulo"], ans: 1, exp: "La categoría omitida es la línea base (cuando todas las demás dummies valen 0)." },

    { s: 3, q: "¿Cuál de estas acciones DEBE hacerse después de partir los datos y solo con entrenamiento?", opts: ["Quitar espacios y poner mayúsculas iniciales en texto", "Mapear 'Sí'/'No' a 1 y 0", "Calcular la mediana para imputar nulos y la media/desvío para escalar", "Marcar una superficie de 5000 m² imposible como NaN"], ans: 2, exp: "Imputar con mediana y escalar aprenden estadísticas de los datos; hacerlo antes de partir filtra información de la prueba." },
    { s: 3, q: "¿Para qué sirve handle_unknown='ignore' en OneHotEncoder?", opts: ["Para borrar las columnas de texto", "Para que el Pipeline no falle si en producción llega una categoría nunca vista en entrenamiento", "Para imputar números faltantes", "Para acelerar el entrenamiento de árboles"], ans: 1, exp: "Si llega una ciudad nueva (ej. Sucre), pone ceros en las columnas dummy en vez de lanzar un error." },
    { s: 3, q: "¿Qué ventaja principal tiene guardar el Pipeline completo con joblib.dump?", opts: ["Comprime las imágenes de matplotlib", "Empaqueta preprocesamiento aprendido y modelo en un solo archivo listo para predecir datos nuevos", "Aumenta el R2 automáticamente", "Evita tener que dividir en train y test"], ans: 1, exp: "Quien cargue el archivo no necesita saber qué medianas, medias o categorías se usaron al entrenar." },

    { s: 4, q: "¿Cuál es la diferencia práctica principal entre Ridge (L2) y Lasso (L1)?", opts: ["Ridge solo sirve para clasificación", "Lasso puede llevar coeficientes irrelevantes exactamente a cero (selecciona variables), mientras Ridge los achica sin anularlos", "Ridge no necesita escalado y Lasso sí", "Lasso nunca usa parámetro alpha"], ans: 1, exp: "La penalización por valor absoluto (L1) produce soluciones dispersas donde muchas variables quedan exactamente en 0." },
    { s: 4, q: "¿Por qué es obligatorio escalar las variables antes de usar Ridge, Lasso o Elastic Net?", opts: ["Porque scikit-learn da error de sintaxis si no", "Porque la penalización depende del tamaño de los coeficientes; sin escalar, las variables con unidades grandes casi no se penalizan", "Para eliminar los valores nulos", "Para convertir regresión en clasificación"], ans: 1, exp: "Sin escalar, el freno de alpha actúa de forma desigual según las unidades de cada columna." },
    { s: 4, q: "¿Qué ocurre cuando el error de entrenamiento baja mucho pero el de validación empieza a subir?", opts: ["Subajuste (underfitting)", "Sobreajuste (overfitting): el modelo está memorizando el ruido del entrenamiento", "El modelo está perfectamente calibrado", "Falta agregar más variables de ruido"], ans: 1, exp: "La brecha creciente entre entrenamiento y validación es la señal clásica de sobreajuste." },

    { s: 5, q: "En un problema donde solo el 10 % de clientes cae en mora, un modelo predice siempre 'no mora' y obtiene 90 % de exactitud. ¿Qué métrica delata que no sirve?", opts: ["La exactitud (accuracy)", "La sensibilidad (recall), que vale 0.0 porque no detecta ningún caso positivo", "La especificidad, que vale 1.0", "El número de filas"], ans: 1, exp: "Con clases desbalanceadas, la exactitud engaña; la sensibilidad muestra cuántos casos positivos reales lograste atrapar." },
    { s: 5, q: "En Regresión Logística, si una variable tiene coeficiente b > 0, ¿qué significa su Odds Ratio eᵇ?", opts: ["Será menor que 1 y reduce la probabilidad", "Será mayor que 1 e indica por cuánto se multiplican las odds del evento al subir la variable", "Es igual al porcentaje de exactitud", "Es la probabilidad directa del cliente"], ans: 1, exp: "e⁰ = 1 (sin efecto); si b > 0 entonces eᵇ > 1 (aumenta las odds); si b < 0 entonces eᵇ < 1 (las reduce)." },
    { s: 5, q: "Si llamar a un cliente que no se iba a ir cuesta poco, pero perder a un cliente real cuesta muchísimo, ¿qué métrica priorizas más?", opts: ["Sensibilidad (recall), para atrapar a la mayor cantidad posible de clientes en riesgo", "Especificidad al 100 %", "Exactitud del baseline", "Tiempo de entrenamiento"], ans: 0, exp: "Alta sensibilidad reduce los Falsos Negativos (clientes que se van sin ser detectados)." },

    { s: 6, q: "Aprobar a un moroso cuesta 8,000 Bs (FN) y rechazar a un buen pagador hace perder 1,500 Bs (FP). Con probabilidades calibradas, ¿qué umbral teórico maximiza la utilidad?", opts: ["0.50 siempre", "1500 / (1500 + 8000) ≈ 0.158", "8000 / (1500 + 8000) ≈ 0.842", "1500 / 8000 ≈ 0.188"], ans: 1, exp: "Con probabilidades calibradas, conviene rechazar cuando p >= Costo_FP / (Costo_FP + Costo_FN) = 1500 / 9500 ≈ 0.158." },
    { s: 6, q: "¿Qué efecto tiene usar class_weight='balanced' en Regresión Logística?", opts: ["Sube drásticamente el AUC", "Mejora la sensibilidad con umbral 0.5, pero descalibra las probabilidades (empeora el Brier Score)", "Elimina la necesidad de escalar", "Reduce a cero los falsos positivos"], ans: 1, exp: "El ordenamiento (AUC) casi no cambia, pero el nivel de las probabilidades se infla y deja de representar frecuencias reales." },
    { s: 6, q: "¿Por qué aplicar SMOTE antes de la validación cruzada produce métricas engañosamente altas?", opts: ["Porque SMOTE borra columnas", "Porque observaciones sintéticas creadas a partir de vecinos se reparten entre entrenamiento y validación, causando fuga", "Porque SMOTE solo funciona en árboles", "Porque cambia el número de pliegues"], ans: 1, exp: "SMOTE debe ir siempre dentro de ImbPipeline para ejecutarse solo sobre el entrenamiento de cada pliegue." },

    { s: 7, q: "¿Qué pasa en k-NN cuando eliges k = 1?", opts: ["El modelo cae en subajuste", "El puntaje en entrenamiento es perfecto (1.0) porque cada punto es su propio vecino más cercano, pero sobreajusta en validación", "No necesita escalado", "Predice siempre el promedio global"], ans: 1, exp: "k = 1 memoriza todos los casos y el ruido; al subir k se suaviza la frontera." },
    { s: 7, q: "¿Por qué las probabilidades de Naive Bayes suelen quedar mal calibradas (muy cerca de 0 o 1)?", opts: ["Porque usa distancias euclidianas", "Porque asume independencia entre variables y, cuando están correlacionadas, multiplica varias veces la misma evidencia", "Porque tarda horas en entrenar", "Porque solo acepta variables escaladas"], ans: 1, exp: "Naive Bayes ordena razonablemente rápido, pero su supuesto 'ingenuo' de independencia empuja las probabilidades a los extremos." },
    { s: 7, q: "En SVM con kernel RBF, ¿qué combinación genera mayor riesgo de sobreajuste?", opts: ["C muy pequeño y gamma muy pequeño", "C grande y gamma grande (margen muy estrecho e islas muy cerradas alrededor de cada punto)", "Escalar las variables con StandardScaler", "Usar validación cruzada estratificada"], ans: 1, exp: "C alto obliga a no cometer errores en entrenamiento y gamma alto hace la frontera hiper-local, memorizando los datos." },

    { s: 8, q: "¿Por qué los árboles de decisión y Random Forest NO necesitan StandardScaler?", opts: ["Porque ignoran las variables numéricas", "Porque hacen cortes por umbrales individuales (ej. edad <= 30), que son invariantes al escalado", "Porque siempre usan regularización L2", "Porque solo funcionan con texto"], ans: 1, exp: "Cambiar de escala o multiplicar por una constante no altera el orden relativo de los valores al buscar un punto de corte." },
    { s: 8, q: "¿Por qué agregar más árboles en Random Forest (de 100 a 400) NO suele sobreajustar?", opts: ["Porque borra los árboles viejos", "Porque promedia árboles independientes entrenados en muestras distintas, lo que estabiliza la varianza hasta converger", "Porque usa parada temprana obligatoria", "Porque fija max_depth=1"], ans: 1, exp: "Promediar modelos independientes diversos reduce varianza sin aumentar sesgo." },
    { s: 8, q: "Al añadir una columna de puro ruido continuo (o un ID), ¿qué método de importancia se deja engañar más?", opts: ["La importancia por permutación en datos de validación", "La importancia por impureza (feature_importances_), porque se mide en entrenamiento y favorece variables con muchos valores distintos", "Ambos le dan exactamente 0", "Ninguno funciona en Random Forest"], ans: 1, exp: "Las variables continuas o IDs ofrecen muchos puntos de corte para memorizar en entrenamiento; permutación en validación las desenmascara." },

    { s: 9, q: "¿Cuál es la diferencia fundamental al agregar muchos árboles entre Random Forest y Boosting?", opts: ["No hay ninguna diferencia", "En Random Forest más árboles estabilizan el error; en Boosting más árboles SÍ pueden sobreajustar", "En Boosting los árboles se entrenan en paralelo sin verse entre sí", "Random Forest necesita parada temprana y Boosting no"], ans: 1, exp: "Como Boosting corrige secuencialmente los residuos, al pasarse de árboles empieza a perseguir ruido y empeora en validación." },
    { s: 9, q: "¿Cómo se relacionan learning_rate y n_estimators en Gradient Boosting / XGBoost / LightGBM?", opts: ["Son independientes", "Al bajar learning_rate, el modelo da pasos más finos y necesita más árboles para llegar a su óptimo", "Al bajar learning_rate necesita menos árboles", "learning_rate debe ser siempre 1.0"], ans: 1, exp: "Regla práctica: tasa baja + techo alto de árboles + parada temprana en validación interna." },
    { s: 9, q: "¿En qué caso el manejo nativo de valores faltantes en LightGBM/XGBoost tiene ventaja real frente a imputar con la mediana?", opts: ["Cuando los datos faltan completamente al azar", "Cuando el hecho de que falte el dato es en sí mismo una señal (ej. un cliente que omite declarar ingresos)", "Solo cuando no hay variables numéricas", "Cuando el dataset tiene 10 filas"], ans: 1, exp: "Si faltar tiene significado, el árbol aprende hacia qué rama enviar los nulos y aprovecha esa señal." },

    { s: 10, q: "¿Por qué la búsqueda aleatoria (RandomizedSearchCV) suele superar a la búsqueda en grilla con el mismo número de pruebas?", opts: ["Porque no usa validación cruzada", "Porque explora muchos más valores distintos de cada perilla y permite mover varias a la vez sin explosión combinatoria", "Porque entrena sobre X_test", "Porque solo ajusta una perilla"], ans: 1, exp: "En 27 pruebas, la grilla 3×3×3 solo ve 3 tasas distintas, mientras que la búsqueda aleatoria prueba 27 tasas distintas y hasta 7 perillas simultáneamente." },
    { s: 10, q: "¿Para qué sirve la validación cruzada anidada (Nested CV) cuando afinas hiperparámetros?", opts: ["Para acelerar Optuna", "Para medir con honestidad el procedimiento completo de búsqueda sin el sesgo optimista de quedarse con el mejor puntaje interno", "Para evitar dividir en entrenamiento y prueba", "Para eliminar variables categóricas"], ans: 1, exp: "El bloque externo nunca participa en elegir perillas, por lo que da una estimación sincera de generalización." },
    { s: 10, q: "Si entre vueltas de validación el AUC varía ±0.025, ¿qué significa encontrar una perilla que mejora el promedio en +0.002?", opts: ["Una mejora gigantesca lista para producción", "Probablemente puro ruido de esa corrida, porque es diez veces más chico que la variación natural entre vueltas", "Que el modelo está mal programado", "Que debes probar 5,000 combinaciones más"], ans: 1, exp: "Siempre hay que comparar el tamaño de la supuesta mejora contra la desviación estándar entre vueltas." }
  ],

  flashcards: [
    { front: "¿Qué es la fuga de información (Data Leakage)?", back: "Usar durante el entrenamiento o preprocesamiento información que no existiría al momento real de predecir (o datos del conjunto de prueba). Produce métricas artificialmente optimistas." },
    { front: "Regla de oro del preprocesamiento: ¿qué va ANTES y qué va DESPUÉS de dividir en train/test?", back: "ANTES: limpieza por reglas fijas que no aprenden de otras filas (espacios, mayúsculas, Sí/No->1/0). DESPUÉS (dentro del Pipeline): todo lo que calcula estadísticas (mediana, media, desvío, categorías, SMOTE)." },
    { front: "¿Qué diferencia hay entre MAE y RMSE?", back: "Ambos están en las unidades de 'y', pero MAE promedia errores absolutos (robusto a extremos) y RMSE eleva al cuadrado antes de promediar, castigando mucho más los errores grandes." },
    { front: "¿Para qué sirve mirar los residuos (real − predicho) en regresión?", back: "Para descubrir patrones que el modelo no captó (estacionalidad, curvas, grupos mal estimados) y decidir qué nuevas variables crear." },
    { front: "¿Qué hace StandardScaler exactamente?", back: "Transforma cada columna numérica con z = (x − μ) / σ usando μ y σ del entrenamiento, dejándola con promedio ~0 y desviación ~1." },
    { front: "¿Qué modelos EXIGEN escalado y cuáles NO?", back: "EXIGEN: Ridge, Lasso, Elastic Net, Regresión Logística (por L2), k-NN y SVM. NO NECESITAN: Árboles de Decisión, Random Forest, Gradient Boosting, XGBoost y LightGBM." },
    { front: "¿Cómo detectas sobreajuste (overfitting) rápidamente?", back: "Comparando el desempeño en entrenamiento vs. validación (return_train_score=True): si entrenamiento es muy bueno pero validación es mucho peor, hay brecha de sobreajuste." },
    { front: "Ridge (L2) vs. Lasso (L1) vs. Elastic Net", back: "Ridge achica todos los pesos sin anularlos. Lasso puede llevar pesos inútiles a exactamente 0 (selecciona variables). Elastic Net combina ambos para manejar variables correlacionadas." },
    { front: "¿Por qué la Exactitud (Accuracy) engaña con clases desbalanceadas?", back: "Porque si solo el 10 % es clase 1, predecir siempre 0 da 90 % de exactitud sin detectar ni un solo caso positivo (Recall = 0)." },
    { front: "Precisión vs. Sensibilidad (Recall)", back: "Precisión = de los que el modelo marcó como positivos, cuántos lo eran (evitar falsas alarmas). Sensibilidad = de todos los positivos reales, cuántos detectó (evitar que se escapen)." },
    { front: "¿Qué es un Odds Ratio (exp(coef)) en Regresión Logística?", back: "Por cuánto se multiplican las odds p/(1−p) al subir esa variable en 1 unidad (o 1 desvío estándar). >1 aumenta el riesgo; <1 lo reduce; =1 no tiene efecto." },
    { front: "¿Qué mide el AUC de la curva ROC?", back: "La probabilidad de que un caso positivo elegido al azar reciba un puntaje mayor que uno negativo. 0.5 es azar; 1.0 es separación perfecta. No depende del umbral." },
    { front: "¿Cuándo mirar la curva Precisión-Recall (AP) además de ROC?", back: "Siempre que las clases estén desbalanceadas, porque se enfoca solo en la clase minoritaria. Su línea base al azar es igual a la proporción de positivos." },
    { front: "¿Qué es calibración y qué mide el Puntaje de Brier?", back: "Un modelo está calibrado si cuando predice 20 %, realmente ocurre ~20 % de las veces. El Brier Score mide el error cuadrático de esas probabilidades (menor es mejor)." },
    { front: "Fórmula del umbral óptimo por matriz de costos", back: "t* = Costo_FP / (Costo_FP + Costo_FN). Válida cuando las probabilidades están bien calibradas." },
    { front: "¿Cómo se aplica SMOTE correctamente en validación cruzada?", back: "Siempre DENTRO de un ImbPipeline para que solo genere datos sintéticos en el entrenamiento de cada vuelta, nunca en validación." },
    { front: "¿Cómo funciona k-NN y cuál es su principal debilidad en producción?", back: "Busca los k ejemplos más cercanos por distancia euclidiana y vota. Exige escalar y es lento al predecir con muchos datos porque compara contra todo el entrenamiento." },
    { front: "¿Por qué Naive Bayes es tan rápido y por qué sus probabilidades fallan?", back: "Solo calcula medias y varianzas por clase (instantáneo), pero asume independencia entre variables y multiplica evidencia correlacionada, generando probabilidades extremas." },
    { front: "¿Qué controlan C y gamma en SVM (kernel RBF)?", back: "C controla cuánto se castigan los errores (margen más estrecho si C sube). gamma controla qué tan local es la curvatura. Ambos altos provocan sobreajuste fuerte." },
    { front: "¿Qué mide el Índice de Gini en un Árbol de Decisión?", back: "Qué tan mezcladas están las clases en un nodo: Gini = 1 − p² − (1−p)². Vale 0 si el nodo es puro y 0.5 si es mitad y mitad." },
    { front: "¿Qué es el error Out-of-Bag (OOB) en Random Forest?", back: "Validación gratuita: cada árbol deja fuera ~1/3 de los datos al hacer bootstrap y se evalúa cada observación solo con los árboles que no la vieron." },
    { front: "Importancia por impureza vs. Importancia por permutación", back: "Impureza se mide en entrenamiento y favorece engañosamente a variables continuas/IDs. Permutación mide la caída real de desempeño en datos nuevos y es confiable." },
    { front: "Bagging (Random Forest) vs. Boosting (XGBoost / LightGBM)", back: "Bagging entrena árboles independientes en paralelo y promedia (reduce varianza, más árboles no sobreajustan). Boosting entrena árboles secuenciales corrigiendo errores previos (más árboles sí sobreajustan)." },
    { front: "¿Cómo evita la parada temprana (Early Stopping) el sobreajuste en Boosting?", back: "Vigila el error en un conjunto de validación interno (extraído de X_train) y frena automáticamente cuando pasan N rondas sin mejora, conservando el mejor número de árboles." },
    { front: "Grilla (GridSearchCV) vs. Aleatoria (RandomizedSearchCV) vs. Optuna", back: "Grilla prueba todas las combinaciones (lenta si hay muchas perillas). Aleatoria sortea rangos con presupuesto fijo (cubre muchos más valores). Optuna aprende de pruebas previas para enfocar la búsqueda." },
    { front: "¿Por qué se sortea learning_rate o reg_lambda en escala logarítmica?", back: "Porque abarcan órdenes de magnitud (0.01 a 0.3 o 0.001 a 10); en escala lineal casi todos los sorteos caerían arriba y apenas se explorarían los valores pequeños." },
    { front: "¿Qué es la Validación Cruzada Anidada (Nested CV) y de dónde sale el modelo final?", back: "Evalúa en un bucle externo lo que eligió un bucle interno para medir sin optimismo. El modelo final NO sale de la anidada, sino de repetir la búsqueda con todo X_train y probar una sola vez en X_test." }
  ]
};
