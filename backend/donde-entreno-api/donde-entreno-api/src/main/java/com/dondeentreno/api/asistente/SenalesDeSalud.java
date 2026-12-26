package com.dondeentreno.api.asistente;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Qué tan en serio hay que tomarse lo que la persona contó de su salud.
 *
 * El asistente no diagnostica: decide si puede seguir hablando de deporte.
 * Con una rodilla dolorida se recomienda con cuidado; con dolor de pecho o
 * un desmayo no se recomienda nada.
 *
 * El navegador tiene las mismas reglas en lib/asistente/senalesSalud.ts,
 * para poder contestar aunque esta API esté dormida. Si se toca una lista,
 * hay que tocar la otra.
 */
public final class SenalesDeSalud {

    /** De menor a mayor gravedad: el orden se usa para comparar. */
    public enum Nivel {
        NINGUNA,
        /** Una lesión, un embarazo, una condición: consultar antes de arrancar. */
        CUIDADO,
        /** Síntomas que un profesional tiene que ver antes de volver a entrenar. */
        URGENCIA,
        /** Habla de hacerse daño: no es momento de hablar de deporte. */
        CRISIS
    }

    private static final Pattern CRISIS = Pattern.compile(
            "\\b(me quiero (morir|matar)|quiero (morirme|matarme|morir)|suicid\\w+"
                    + "|no quiero (vivir|seguir viviendo)|quitarme la vida"
                    + "|terminar con mi vida|quiero (lastimarme|hacerme dano))\\b"
                    /* "me quiero matar entrenando" y "morir de risa" son otra cosa. */
                    + "(?! (de (risa|calor|hambre|sueno|verguenza)|entrenando|haciendo|en el|en la|en clase|a pesas))"
    );

    private static final Pattern URGENCIA = Pattern.compile(
            "\\b((me )?(duele|dolor|dolores|puntada|puntadas|pinchazo|pinchazos|opresion|molestia|aprieta)"
                    + "( \\w+){0,3} (pecho|corazon)"
                    + "|presion en el pecho"
                    + "|pecho( \\w+){0,2} (duele|aprieta|oprimido)"
                    + "|(me )?(desmaye|desmayo|desmayos|desmaya|desmayado|desmayada|desvaneci)"
                    + "|perdi el conocimiento"
                    + "|(no puedo|me cuesta) respirar"
                    + "|palpitaciones|taquicardia"
                    + "|(me )?(mareo|mareos|maree|mareado|mareada)"
                    + "|(me )?(duerme|durmio) el brazo"
                    + "|golpe (fuerte )?en la cabeza"
                    + "|convulsion|convulsiones)\\b"
    );

    private static final Pattern CUIDADO = Pattern.compile(
            "\\b(lesion|lesionado|lesionada|lesiones|lesione|me duele|me duelen|le duele|dolor|dolores"
                    + "|operado|operada|operaron|cirugia|hernia|artrosis|artritis"
                    + "|rehabilitacion|kinesiologo|kinesiologa|medico|medica"
                    + "|rodilla|rodillas|espalda|cervicales|lumbar|menisco|esguince|fractura"
                    + "|embarazada|embarazo|presion alta|hipertension|hipertenso|hipertensa"
                    + "|diabetes|diabetico|diabetica|asma|epilepsia|arritmia|marcapasos"
                    + "|problema cardiaco|corazon|(me )?falta el aire|falta de aire)\\b"
    );

    /** "no me duele nada" no es una señal: se miran las dos palabras previas. */
    private static final Pattern NEGACION_PREVIA =
            Pattern.compile("(^| )(no|nunca|jamas|sin|tampoco)( \\w+)? $");

    /**
     * Ante una crisis solo cuenta el "no" pegado: "no aguanto más, me
     * quiero morir" no puede leerse como una negación.
     */
    private static final Pattern NEGACION_PEGADA = Pattern.compile("(^| )no $");

    private static final Pattern CORTES =
            Pattern.compile("[.,;:!?\\n]| pero ", Pattern.CASE_INSENSITIVE);

    private SenalesDeSalud() {
    }

    /** La señal más grave que aparece en el texto. */
    public static Nivel nivelDe(String texto) {
        if (texto == null || texto.isBlank()) {
            return Nivel.NINGUNA;
        }

        /*
          Se corta por signos antes de normalizar: en "no, me duele el
          pecho" la coma es la diferencia entre negar y responder.
        */
        List<String> clausulas = new ArrayList<>();
        for (String clausula : CORTES.split(texto)) {
            clausulas.add(ResolutorConsulta.normalizar(clausula));
        }

        /* La crisis incluye su propio "no" ("no quiero vivir"). */
        if (aparece(CRISIS, NEGACION_PEGADA, clausulas)) {
            return Nivel.CRISIS;
        }

        if (aparece(URGENCIA, NEGACION_PREVIA, clausulas)) {
            return Nivel.URGENCIA;
        }

        return aparece(CUIDADO, NEGACION_PREVIA, clausulas) ? Nivel.CUIDADO : Nivel.NINGUNA;
    }

    private static boolean aparece(Pattern patron, Pattern negacion, List<String> clausulas) {
        for (String clausula : clausulas) {
            Matcher hallazgo = patron.matcher(clausula);

            while (hallazgo.find()) {
                String antes = clausula.substring(0, hallazgo.start());

                if (!negacion.matcher(antes).find()) {
                    return true;
                }
            }
        }

        return false;
    }
}
