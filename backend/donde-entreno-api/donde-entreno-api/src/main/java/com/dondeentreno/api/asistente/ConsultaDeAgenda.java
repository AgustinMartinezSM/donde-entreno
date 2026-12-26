package com.dondeentreno.api.asistente;

import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.TextStyle;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.IntStream;

/**
 * La parte de la pregunta que se contesta con datos publicados: qué día,
 * en qué momento, para qué edad y si quiere saber el precio.
 *
 * Los días usan el mismo texto que la columna dia_semana (LUNES, SABADO).
 *
 * @param dias          días pedidos; vacío si no nombró ninguno.
 * @param momento       mañana, tarde o noche; null si no dijo.
 * @param desdeHora     solo para "hoy": las que ya empezaron no sirven.
 * @param edad          edad de quien va a entrenar; null si no dijo.
 * @param paraChicos    pidió algo infantil sin decir la edad.
 * @param pideHorario   preguntó cuándo o a qué hora.
 * @param pidePrecio    preguntó cuánto sale.
 */
public record ConsultaDeAgenda(
        Set<String> dias,
        Momento momento,
        LocalTime desdeHora,
        Integer edad,
        boolean paraChicos,
        boolean pideHorario,
        boolean pidePrecio
) {

    /** Mismos cortes que usa la home (lib/costa.ts). */
    public enum Momento {
        MANANA("a la mañana"),
        TARDE("a la tarde"),
        NOCHE("a la noche");

        private final String frase;

        Momento(String frase) {
            this.frase = frase;
        }

        public String frase() {
            return frase;
        }

        public static Momento de(LocalTime hora) {
            if (hora.getHour() >= 5 && hora.getHour() < 12) {
                return MANANA;
            }

            return hora.getHour() >= 12 && hora.getHour() < 19 ? TARDE : NOCHE;
        }
    }

    public static final List<String> SEMANA = List.of(
            "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO", "DOMINGO"
    );

    private static final ZoneId ZONA = ZoneId.of("America/Argentina/Buenos_Aires");

    private static final Map<Momento, Pattern> FRASES_DE_MOMENTO = Map.of(
            Momento.MANANA, Pattern.compile("\\b(a|por|de|en) la manana\\b|\\bmanana a la manana\\b|\\btemprano\\b"),
            Momento.TARDE, Pattern.compile("\\b(a|por|de|en) la tarde\\b|\\besta tarde\\b"),
            Momento.NOCHE, Pattern.compile("\\b(a|por|de|en) la noche\\b|\\besta noche\\b|\\bde noche\\b")
    );

    /** "mañana" es el día siguiente salvo que venga con artículo. */
    private static final Pattern DIA_SIGUIENTE = Pattern.compile("(?<!\\bla )\\bmanana\\b");

    private static final Pattern HOY = Pattern.compile("\\b(hoy|esta tarde|esta noche)\\b");

    private static final Pattern FIN_DE_SEMANA =
            Pattern.compile("\\b(fin de semana|fines de semana|finde|findes)\\b");

    private static final Pattern HORARIO = Pattern.compile(
            "\\b(horario|horarios|que dia|que dias|a que hora|cuando (es|son|hay|se|dan|empieza))\\b");

    private static final Pattern PRECIO = Pattern.compile(
            "\\b(precio|precios|cuota|arancel|mensualidad|barato|barata|baratos|baratas|economico|economica"
                    + "|cuanto (sale|salen|cuesta|cuestan|vale|valen|esta|cobran))\\b");

    /** "hace 10 años que no entreno" habla de tiempo, no de edad. */
    private static final Pattern EDAD =
            Pattern.compile("(?<!hace )(?<!hace como )\\b(\\d{1,2}) anos\\b");

    private static final Pattern CHICOS = Pattern.compile(
            "\\b(para (chicos|chicas|ninos|ninas|nenes|nenas)|infantil|infantiles|mi (hijo|hija|nene|nena))\\b");

    /** Hasta esta edad mínima una clase cuenta como infantil. */
    private static final int EDAD_INFANTIL = 12;

    /** Días que NO puede: leerlos como pedido sería contestar al revés. */
    private static final Pattern DIAS_DESCARTADOS =
            Pattern.compile("\\b(no puedo|no quiero|menos|salvo|excepto)\\b");

    public static ConsultaDeAgenda desde(String texto, ZonedDateTime ahora) {
        String normalizado = ResolutorConsulta.normalizar(texto);
        ZonedDateTime aca = ahora.withZoneSameInstant(ZONA);
        Set<String> dias = new LinkedHashSet<>();
        Momento momento = null;
        LocalTime desdeHora = null;

        if (!DIAS_DESCARTADOS.matcher(normalizado).find()) {
            for (String dia : SEMANA) {
                if (Pattern.compile("\\b" + dia.toLowerCase(Locale.ROOT) + "s?\\b")
                        .matcher(normalizado).find()) {
                    dias.add(dia);
                }
            }

            if (FIN_DE_SEMANA.matcher(normalizado).find()) {
                dias.add("SABADO");
                dias.add("DOMINGO");
            }

            if (dias.isEmpty() && HOY.matcher(normalizado).find()) {
                dias.add(SEMANA.get(aca.getDayOfWeek().getValue() - 1));
                desdeHora = aca.toLocalTime();
            }

            if (dias.isEmpty() && DIA_SIGUIENTE.matcher(normalizado).find()) {
                dias.add(SEMANA.get(aca.plusDays(1).getDayOfWeek().getValue() - 1));
            }

            for (Momento posible : Momento.values()) {
                if (FRASES_DE_MOMENTO.get(posible).matcher(normalizado).find()) {
                    momento = posible;
                    break;
                }
            }
        }

        Matcher hallazgoDeEdad = EDAD.matcher(normalizado);
        Integer edad = hallazgoDeEdad.find() ? Integer.valueOf(hallazgoDeEdad.group(1)) : null;

        return new ConsultaDeAgenda(
                Set.copyOf(dias),
                momento,
                desdeHora,
                edad,
                edad == null && CHICOS.matcher(normalizado).find(),
                HORARIO.matcher(normalizado).find(),
                PRECIO.matcher(normalizado).find()
        );
    }

    /** ¿Preguntó algo que está en los datos publicados? */
    public boolean pideAlgo() {
        return filtraPorDia() || edad != null || paraChicos || pideHorario || pidePrecio;
    }

    public boolean filtraPorDia() {
        return !dias.isEmpty() || momento != null;
    }

    public boolean coincide(String dia, LocalTime inicio) {
        return (dias.isEmpty() || dias.contains(dia))
                && (momento == null || Momento.de(inicio) == momento)
                && (desdeHora == null || inicio.isAfter(desdeHora));
    }

    /**
     * ¿Es para esa edad? Si la actividad no informa ninguna, sirve para una
     * persona adulta pero no se da por hecho que reciba chicos.
     */
    public boolean admiteEdad(Integer minima, Integer maxima) {
        if (paraChicos) {
            return minima != null && minima <= EDAD_INFANTIL;
        }

        if (edad == null) {
            return true;
        }

        if (minima == null && maxima == null) {
            return edad >= 18;
        }

        return (minima == null || edad >= minima) && (maxima == null || edad <= maxima);
    }

    /** Los días que siguen al último pedido, en orden, sin repetirlo. */
    public List<String> diasSiguientes() {
        int ultimo = SEMANA.stream().filter(dias::contains).mapToInt(SEMANA::indexOf).max().orElse(-1);

        return ultimo < 0 ? List.of() : IntStream.range(1, SEMANA.size())
                .mapToObj(salto -> SEMANA.get((ultimo + salto) % SEMANA.size()))
                .toList();
    }

    /** "el martes a la noche", "hoy", "para 8 años". */
    public String describir() {
        StringBuilder frase = new StringBuilder();

        if (desdeHora != null) {
            frase.append(" para lo que queda de hoy");
        } else if (!dias.isEmpty()) {
            frase.append(" para el ").append(SEMANA.stream()
                    .filter(dias::contains)
                    .map(ConsultaDeAgenda::nombreDelDia)
                    .reduce((uno, otro) -> uno + " o " + otro)
                    .orElse(""));
        }

        if (momento != null) {
            frase.append(" ").append(momento.frase());
        }

        if (paraChicos) {
            frase.append(" para chicos");
        } else if (edad != null) {
            frase.append(" para ").append(edad).append(" años");
        }

        return frase.toString();
    }

    public static String nombreDelDia(String dia) {
        return java.time.DayOfWeek.of(SEMANA.indexOf(dia) + 1)
                .getDisplayName(TextStyle.FULL, Locale.forLanguageTag("es-AR"));
    }
}
