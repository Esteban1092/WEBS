class ChatbotAI {
    constructor() {
        this.isOpen = false;
        this.lastTopic = null;
        this.lastQuestion = null;
        this.knowledgeBase = this.buildKnowledgeBase();
        this.init();
    }

    buildKnowledgeBase() {
        return {
            greetings: {
                patterns: ['hola', 'buenas', 'hey', 'hi', 'buenos dias', 'buenas tardes', 'buenas noches', 'que tal', 'saludos', 'epa', 'que onda'],
                responses: [
                    'Hola! Bienvenido a 3D Studio. Somos una mini empresa de Chalco que hace impresiones 3D y desarrollo web. En que te puedo ayudar? Te interesan las impresiones 3D o necesitas una pagina web?',
                    'Hola! Que gusto que nos escribas. Hacemos impresiones 3D de alta calidad y tambien desarrollamos paginas web. Que te interesa?'
                ]
            },
            quehacen: {
                patterns: ['que hacen', 'que ofrecen', 'servicios', 'a que se dedican', 'que venden', 'que tienen', 'que manejan', 'que es 3d studio'],
                responses: [
                    'En 3D Studio nos dedicamos a dos cosas principales:\n\n1. IMPRESIONES 3D - Hacemos figuras, piezas funcionales, decoracion y diseños personalizados con materiales de alta calidad (PLA, PLA+, PETG, TPU).\n\n2. DESARROLLO WEB - Creamos paginas web profesionales desde $3,000 MXN.\n\nTe interesa alguno de nuestros servicios? Puedo darte mas detalles.',
                    'Somos una empresa joven de Chalco que ofrece:\n\n- Impresiones 3D: figuras, piezas funcionales, decoracion, prototipos y diseños personalizados\n- Desarrollo web: paginas basicas, profesionales y premium\n\nTodo con materiales de calidad y entregas puntuales. Te interesa saber precios o algo en especifico?'
                ]
            },
            web_basica: {
                patterns: ['basica', 'básica', 'plan basico', 'plan básico', 'landing', 'pagina basica', 'pagina básica', 'la basica', 'quiero la basica', 'me interesa la basica', 'basico', 'básico'],
                responses: [
                    'Nuestro plan BASICO cuesta $3,000 MXN e incluye:\n\n- Landing page (pagina de una sola seccion)\n- Diseño responsivo (se ve bien en celular y PC)\n- Formulario de contacto\n- 1 revision incluida\n- Hosting por 1 mes\n- Entrega en 7 dias habiles\n\nIMPORTANTE: Revisiones adicionales despues de la primera se cobran aparte ($200-$500 MXN segun el cambio).\n\nTe interesa? Puedo tomar tus datos para agendar o tienes alguna duda?'
                ]
            },
            web_profesional: {
                patterns: ['profesional', 'plan profesional', 'la profesional', 'quiero la profesional', 'me interesa la profesional', '5 paginas', 'cinco paginas'],
                responses: [
                    'Nuestro plan PROFESIONAL cuesta $8,000 MXN (el mas popular!) e incluye:\n\n- Hasta 5 paginas\n- Diseño personalizado\n- SEO basico (para que te encuentren en Google)\n- Blog integrado\n- 3 revisiones incluidas\n- Hosting por 3 meses\n- Entrega en 15 dias habiles\n\nIMPORTANTE: Revisiones adicionales despues de las 3 incluidas se cobran aparte ($300-$600 MXN segun el cambio).\n\nTe interesa este plan? Puedo tomar tus datos para agendar.'
                ]
            },
            web_premium: {
                patterns: ['premium', 'plan premium', 'la premium', 'quiero la premium', 'me interesa la premium', 'ecommerce', 'tienda en linea', 'tienda online'],
                responses: [
                    'Nuestro plan PREMIUM cuesta $15,000+ MXN e incluye:\n\n- Paginas ilimitadas\n- E-commerce (tienda en linea con pagos)\n- Panel de administracion\n- SEO avanzado\n- Revisiones ilimitadas\n- Hosting por 6 meses\n- Soporte prioritario\n- Entrega en 30 dias habiles\n\nIMPORTANTE: Al tener revisiones ilimitadas, NO hay cobro extra por cambios.\n\nTe interesa? Puedo tomar tus datos para agendar una reunion.'
                ]
            },
            impresion3d: {
                patterns: ['impresion 3d', 'impresiones 3d', 'imprimir', '3d', 'figura', 'pieza', 'imprimir algo', 'quiero imprimir', 'impresion'],
                responses: [
                    'Hacemos impresiones 3D de alta calidad! Trabajamos con:\n\n- Figuras decorativas (dragones, personajes, etc.)\n- Piezas funcionales (soportes, organizadores, repuestos)\n- Decoracion (maceteros, lamparas, etc.)\n- Diseños 100% personalizados\n\nMateriales: PLA, PLA+, PETG, TPU\n\nPrecios desde $80 MXN para piezas pequeñas.\n\nTe interesa alguna pieza en particular o tienes un diseño en mente?'
                ]
            },
            precios3d: {
                patterns: ['precio', 'cuanto cuesta', 'cotizacion', 'costo', 'cuanto vale', 'tarifa', 'precios', 'cotizar', 'cuanto cobran', 'cuanto', 'precios 3d', 'cuanto cuesta una impresion'],
                responses: [
                    'Nuestros precios de impresiones 3D son:\n\n- Piezas pequeñas: desde $80 MXN\n- Piezas medianas: desde $200 MXN\n- Piezas grandes: desde $350 MXN\n- Piezas personalizadas: cotizacion segun diseño\n\nEl precio depende del tamaño, complejidad y material.\n\nQuieres cotizar algo en especifico? Mandanos tu diseño o idea y te damos precio exacto.'
                ]
            },
            materiales: {
                patterns: ['material', 'pla', 'abs', 'resina', 'filamento', 'que material', 'materiales', 'de que esta hecho'],
                responses: [
                    'Trabajamos con estos materiales:\n\n- PLA: Biodegradable, ideal para figuras y decoracion\n- PLA+: Mayor resistencia y mejor acabado\n- PETG: Resistente al calor y flexible\n- TPU: Flexible y elastico (para piezas que necesitan flexibilidad)\n\nCada material tiene sus ventajas. Para que tipo de pieza lo necesitas? Te puedo recomendar el mejor material.'
                ]
            },
            tiempo: {
                patterns: ['tiempo', 'tardo', 'demora', 'cuanto tarda', 'entrega', 'rapido', 'urgente', 'dias', 'dias habiles', 'cuando', 'tiempo de entrega'],
                responses: [
                    'Nuestros tiempos de entrega son:\n\nIMPRESIONES 3D:\n- Piezas pequeñas: 1-2 dias\n- Piezas medianas: 2-4 dias\n- Piezas grandes: 5-7 dias\n\nDESARROLLO WEB:\n- Basica ($3,000): 7 dias habiles\n- Profesional ($8,000): 15 dias habiles\n- Premium ($15,000+): 30 dias habiles\n\nHacemos entregas puntuales. Necesitas algo urgente? Dinos y vemos que podemos hacer.'
                ]
            },
            mantenimiento: {
                patterns: ['mantenimiento', 'mantener', 'hosting', 'renovacion', 'renovar', 'mensual', 'mes', 'despues', 'despues del hosting'],
                responses: [
                    'Sobre el mantenimiento de paginas web:\n\nDespues del periodo de hosting incluido:\n- Costo: $300 - $500 MXN al mes\n- Incluye: actualizaciones, soporte basico, seguridad\n\nRevisiones adicionales:\n- Cada revision extra despues de las incluidas se cobra aparte\n- Basica: 1 revision incluida, extras $200-$500\n- Profesional: 3 revisiones incluidas, extras $300-$600\n- Premium: Revisiones ilimitadas (sin costo extra)\n\nTe interesa alguno de nuestros planes web?'
                ]
            },
            envio: {
                patterns: ['envio', 'envios', 'mandan', 'domicilio', 'entrega', 'chalco', 'cdmx', 'edomex', 'envio gratis', 'punto de encuentro', 'recoger', 'retiro', 'plaza', 'iglesia', 'sebastian', 'hidalgo', 'optica', 'ixtapaluca', 'cortijo', 'snedero', 'donde recojo'],
                responses: [
                    'Informacion de envios (SOLO impresiones 3D):\n\nCHALCO: Envio local SIN costo extra\nCDMX/EdoMex: Se envia pero tiene costo extra\n\nNo tenemos sucursales, pero puedes recoger en estos puntos de encuentro:\n- Plaza 2 Mil\n- Iglesia de Chalco\n- Sebastian\n- Plaza Hidalgo\n- Optica de Chalco\n- Ixtapaluca\n- Cortijo\n- Snedero\n\nIMPORTANTE: No se hacen devoluciones en impresiones 3D.\n\nDonde te quedaria mas comodo recoger?'
                ]
            },
            devolucion: {
                patterns: ['devolucion', 'devolver', 'reembolso', 'garantia', 'cambio', 'no me gusto', 'y si no me gusta'],
                responses: [
                    'Nuestra politica de devoluciones:\n\nNO se hacen devoluciones en impresiones 3D. Por eso te recomendamos:\n\n- Revisar bien los detalles antes de ordenar\n- Preguntarnos todas tus dudas antes\n- Ver referencias de piezas similares\n\nQueremos que quedes satisfecho desde la primera vez. Tienes alguna duda sobre alguna pieza?'
                ]
            },
            web: {
                patterns: ['web', 'pagina web', 'sitio web', 'desarrollo web', 'tienda online', 'aplicacion web', 'pagina', 'sitio', 'quiero una web', 'necesito una pagina'],
                responses: [
                    'Hacemos paginas web profesionales! Estos son nuestros planes:\n\nBASICA - $3,000 MXN (7 dias)\nLanding page, diseño responsivo, formulario, 1 revision, hosting 1 mes\n\nPROFESIONAL - $8,000 MXN (15 dias) MAS POPULAR\nHasta 5 paginas, diseño personalizado, SEO, blog, 3 revisiones, hosting 3 meses\n\nPREMIUM - $15,000+ MXN (30 dias)\nPaginas ilimitadas, e-commerce, panel admin, SEO avanzado, revisiones ilimitadas, hosting 6 meses\n\nMantenimiento despues: $300-$500/mes\n\nCual te interesa? Basica, Profesional o Premium?'
                ]
            },
            personalizado: {
                patterns: ['personalizado', 'custom', 'mi diseño', 'idea', 'proyecto especial', 'disenio propio', 'revisiones', 'revision', 'cobro extra', 'aparte', 'quiero algo', 'tengo una idea'],
                responses: [
                    'Nos encantan los proyectos personalizados! Podemos hacer:\n\n- Figuras con tu diseño\n- Piezas funcionales a medida\n- Prototipos\n- Cualquier idea que tengas\n\nSolo necesitamos:\n- Descripcion detallada o imagen de referencia\n- Medidas aproximadas\n- Cantidad deseada\n- Material preferido (te podemos recomendar)\n\nCada revision adicional despues de las incluidas se cobra aparte.\n\nCuentanos tu idea y te cotizamos sin compromiso. Tienes algo en mente?'
                ]
            },
            contacto: {
                patterns: ['contacto', 'whatsapp', 'telefono', 'numero', 'instagram', 'correo', 'email', 'redes', 'admin', 'hablar', 'esteban', 'como te contacto', 'quiero hablar con alguien'],
                responses: [
                    'Nos puedes contactar por:\n\nWhatsApp: 55 2772 9551\nInstagram: @esteban__20108\nEmail: estebanjesusgonzalezflores@gmail.com\n\nHorario de atencion del admin (Esteban):\n3:00 PM - 9:00 PM\n\nFuera de horario te respondemos al dia siguiente.\n\nTambien puedes usar el boton verde de WhatsApp en la esquina inferior izquierda para escribirme directo.\n\nComo prefieres contactarnos?'
                ]
            },
            horario: {
                patterns: ['horario', 'hora', 'atienden', 'disponible', 'cuando', '3pm', '9pm', 'tarde', 'noche', 'abren', 'a que hora'],
                responses: [
                    'Nuestro horario de atencion es:\n\nAdmin (Esteban): 3:00 PM a 9:00 PM\n\nFuera de horario:\n- Puedes dejar tu mensaje/pedido\n- Te respondemos al dia siguiente en la mañana\n- Los pedidos se pueden hacer las 24 horas desde la web\n\nNecesitas algo urgente o puede esperar a nuestro horario?'
                ]
            },
            ubicacion: {
                patterns: ['donde', 'ubicacion', 'direccion', 'sucursal', 'local', 'oficina', 'donde estan', 'en donde', 'donde quedan'],
                responses: [
                    'Estamos en Chalco, Estado de Mexico.\n\nNo tenemos sucursales fisicas, pero:\n- Envio GRATIS en Chalco\n- CDMX/EdoMex con costo extra\n- Puedes recoger en puntos de encuentro:\n  - Plaza 2 Mil\n  - Iglesia de Chalco\n  - Sebastian\n  - Plaza Hidalgo\n  - Optica de Chalco\n  - Ixtapaluca\n  - Cortijo\n  - Snedero\n\nDonde te quedaria mas comodo?'
                ]
            },
            pago: {
                patterns: ['pago', 'pagar', 'metodo de pago', 'tarjeta', 'transferencia', 'stripe', 'como pago', 'aceptan', 'formas de pago'],
                responses: [
                    'Aceptamos estos metodos de pago:\n\n- Tarjeta de credito/debito (via Stripe, super seguro)\n- Transferencia bancaria\n- Pago en efectivo (al recoger tu pedido)\n\nIMPORTANTE: Si pagas por transferencia, por favor envia captura de pantalla del comprobante por WhatsApp al 55 2772 9551 para confirmar tu pago.\n\nTodos los pagos con tarjeta son procesados por Stripe, asi que tu informacion esta segura.\n\nComo prefieres pagar?'
                ]
            },
            transferencia: {
                patterns: ['transferencia', 'transferir', 'comprobante', 'captura', 'screenshot', 'comprobante de pago'],
                responses: [
                    'Si pagas por transferencia bancaria:\n\n1. Haz la transferencia a nuestra cuenta\n2. Toma una CAPTURA DE PANTALLA del comprobante\n3. Enviala por WhatsApp al 55 2772 9551\n4. Te confirmamos recibido y empezamos tu pedido\n\nEsto es IMPORTANTE para poder verificar tu pago y comenzar con tu proyecto.\n\nTienes alguna otra duda?'
                ]
            },
            donacion: {
                patterns: ['donacion', 'donar', 'apoyar', 'apoyo', 'contribuir', 'ayudar'],
                responses: [
                    'Gracias por tu interes en apoyarnos! Puedes donar:\n\n- Un Cafe: $50 MXN\n- Aprecio: $100 MXN\n- Estrella: $250 MXN\n- Premium: $500 MXN\n- Monto personalizado: Tu eliges!\n\nTu apoyo nos ayuda a seguir creciendo y mejorando nuestros servicios.\n\nQuieres hacer una donacion?'
                ]
            },
            si: {
                patterns: ['si', 'sí', 'claro', 'obvio', 'por supuesto', 'dale', 'va', 'ok', 'okay', 'yes', 'yeah', 'me interesa', 'quiero', 'lo quiero', 'me gusta', 'si me interesa'],
                responses: [
                    'Genial! Que bien que te interese. Para avanzar necesito algunos datos:\n\n- Tu nombre\n- Tu numero de WhatsApp\n- Que tipo de proyecto necesitas\n\nPuedes llenar el formulario en la seccion correspondiente de la web o escribirme directo por WhatsApp al 55 2772 9551.\n\nPor donde prefieres continuar?'
                ]
            },
            no: {
                patterns: ['no', 'nel', 'noup', 'no gracias', 'no me interesa', 'mejor no', 'no quiero'],
                responses: [
                    'Entendido! No hay problema. Si cambias de opinion o tienes alguna otra duda, aqui estoy para ayudarte.\n\nRecuerda que puedes ver nuestro catalogo de impresiones 3D o nuestros planes web cuando quieras.\n\nAlgo mas en lo que te pueda ayudar?'
                ]
            },
            gracias: {
                patterns: ['gracias', 'thank', 'genial', 'perfecto', 'excelente', 'buena info', 'me ayudaste', 'entendido', 'ya entendi', 'ya se', 'ok gracias'],
                responses: [
                    'De nada! Me da gusto poder ayudarte. Si tienes mas preguntas o te interesa alguno de nuestros servicios, aqui estoy.\n\nRecuerda que puedes hacer tu pedido directamente desde la web o escribirnos por WhatsApp.\n\nAlgo mas en lo que te pueda ayudar?',
                    'Con gusto! Estamos para servirte. Si necesitas algo mas, no dudes en preguntar.\n\nTe interesa ver nuestro catalogo de impresiones 3D o nuestros planes de desarrollo web?'
                ]
            },
            despedida: {
                patterns: ['adios', 'bye', 'nos vemos', 'hasta luego', 'chao', 'me voy', 'ya me voy'],
                responses: [
                    'Hasta luego! Fue un gusto atenderte. Recuerda que estamos disponibles de 3PM a 9PM.\n\nSi te interesa algo, puedes hacer tu pedido desde la web o escribirnos por WhatsApp al 55 2772 9551.\n\nQue estes muy bien!',
                    'Adios! Si necesitas algo mas, aqui estaremos. Exito con tu proyecto!\n\nRecuerda: Impresiones 3D y desarrollo web de calidad. Te esperamos!'
                ]
            },
            quien: {
                patterns: ['quien', 'quienes son', 'sobre ustedes', 'empresa', 'negocio', 'quien eres'],
                responses: [
                    'Somos 3D Studio, una mini empresa joven e innovadora de Chalco, Estado de Mexico.\n\nNos especializamos en:\n- Impresiones 3D de alta calidad (figuras, piezas funcionales, decoracion, personalizados)\n- Desarrollo web profesional (landing pages, tiendas online, aplicaciones web)\n\nUsamos materiales premium y hacemos entregas puntuales. Nuestro admin es Esteban y atiende de 3PM a 9PM.\n\nTe interesa alguno de nuestros servicios?'
                ]
            }
        };
    }

    init() {
        const toggle = document.getElementById('chatbotToggle');
        const chatbot = document.getElementById('chatbot');
        const closeBtn = document.getElementById('chatbotClose');
        const sendBtn = document.getElementById('chatSend');
        const input = document.getElementById('chatInput');

        toggle.addEventListener('click', () => {
            this.isOpen = !this.isOpen;
            chatbot.classList.toggle('active', this.isOpen);
            if (this.isOpen) {
                document.querySelector('.chatbot-badge').style.display = 'none';
            }
        });

        closeBtn.addEventListener('click', () => {
            this.isOpen = false;
            chatbot.classList.remove('active');
        });

        sendBtn.addEventListener('click', () => this.sendMessage());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
    }

    sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        if (!message) return;

        this.addMessage(message, 'user');
        input.value = '';

        setTimeout(() => {
            const response = this.getResponse(message);
            this.addMessage(response, 'bot');
        }, 400 + Math.random() * 600);
    }

    addMessage(text, type) {
        const container = document.getElementById('chatbotMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;

        const avatar = type === 'bot' ? '' : '';
        const formattedText = text.replace(/\n/g, '<br>');

        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content glass">
                <p>${formattedText}</p>
            </div>
        `;

        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
    }

    getResponse(input) {
        const normalizedInput = input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

        // Si es respuesta corta y hay contexto, usar contexto
        if (normalizedInput.length <= 15 && this.lastQuestion) {
            if (this.lastQuestion === 'web_plan') {
                if (normalizedInput.includes('basica') || normalizedInput.includes('basico') || normalizedInput === '1' || normalizedInput === 'la primera') {
                    this.lastTopic = 'web_basica';
                    return this.knowledgeBase.web_basica.responses[0];
                }
                if (normalizedInput.includes('profesional') || normalizedInput === '2' || normalizedInput === 'la segunda') {
                    this.lastTopic = 'web_profesional';
                    return this.knowledgeBase.web_profesional.responses[0];
                }
                if (normalizedInput.includes('premium') || normalizedInput === '3' || normalizedInput === 'la tercera') {
                    this.lastTopic = 'web_premium';
                    return this.knowledgeBase.web_premium.responses[0];
                }
            }
            if (this.lastQuestion === 'si_no') {
                if (['si', 'sí', 'claro', 'dale', 'va', 'ok', 'si me interesa', 'me interesa', 'quiero', 'lo quiero'].includes(normalizedInput)) {
                    this.lastQuestion = null;
                    return this.knowledgeBase.si.responses[0];
                }
                if (['no', 'nel', 'no gracias', 'mejor no', 'no quiero'].includes(normalizedInput)) {
                    this.lastQuestion = null;
                    return this.knowledgeBase.no.responses[0];
                }
            }
        }

        // Buscar match en knowledge base
        let bestMatch = null;
        let bestScore = 0;
        let matchedCategory = null;

        for (const [category, data] of Object.entries(this.knowledgeBase)) {
            for (const pattern of data.patterns) {
                const normalizedPattern = pattern.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                if (normalizedInput.includes(normalizedPattern) || normalizedPattern.includes(normalizedInput)) {
                    const score = normalizedPattern.length + (normalizedInput.includes(normalizedPattern) ? 10 : 0);
                    if (score > bestScore) {
                        bestScore = score;
                        bestMatch = data;
                        matchedCategory = category;
                    }
                }
            }
        }

        if (bestMatch) {
            this.lastTopic = matchedCategory;
            
            // Si pregunta sobre web, preparar contexto
            if (matchedCategory === 'web') {
                this.lastQuestion = 'web_plan';
            } else if (matchedCategory === 'web_basica' || matchedCategory === 'web_profesional' || matchedCategory === 'web_premium') {
                this.lastQuestion = 'si_no';
            } else {
                this.lastQuestion = null;
            }
            
            return bestMatch.responses[Math.floor(Math.random() * bestMatch.responses.length)];
        }

        // Respuesta cuando no entiende - siempre util
        this.lastTopic = 'noentiende';
        const noEntiendeResponses = [
            'Disculpa, no estoy seguro de entender. Pero te puedo ayudar con:\n\n- Informacion sobre impresiones 3D y precios\n- Desarrollo web y cotizaciones (Basica $3,000 / Profesional $8,000 / Premium $15,000+)\n- Envios y puntos de encuentro\n- Metodos de pago (incluyendo transferencia con captura)\n- Contacto y ubicacion\n\nSobre que te gustaria saber? O si prefieres, puedes escribirnos directo por WhatsApp al 55 2772 9551.',
            'No estoy seguro de entender tu pregunta. Soy el asistente de 3D Studio y te puedo informar sobre:\n\n- Nuestras impresiones 3D (figuras, piezas, decoracion desde $80 MXN)\n- Desarrollo de paginas web (desde $3,000 MXN)\n- Precios y cotizaciones\n- Envios y entregas\n- Como contactarnos\n\nQue te interesa saber?'
        ];
        return noEntiendeResponses[Math.floor(Math.random() * noEntiendeResponses.length)];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new ChatbotAI();
});
