
const SVG_NS = "http://www.w3.org/2000/svg";

function createWavyBorder(container) {
    const img = container.querySelector("img");
    if (!img) return;

    const amplitude = 8;
    const wavelength = 50;
    const cornerRadius = 25;
    const width = 3;

    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("aria-hidden", "true");

    const image = document.createElementNS(SVG_NS, "image");
    image.setAttribute("preserveAspectRatio", "none");

    const clip = document.createElementNS(SVG_NS, "clipPath");
    const clipPath = document.createElementNS(SVG_NS, "path");
    const border = document.createElementNS(SVG_NS, "path");

    const clipId = `wavy-${crypto.randomUUID()}`;

    clip.setAttribute("id", clipId);
    clip.appendChild(clipPath);

    image.setAttribute("clip-path", `url(#${clipId})`);

    border.setAttribute("fill", "none");
    border.setAttribute("stroke", "#9c619e");
    border.setAttribute("stroke-width", width);
    border.setAttribute("stroke-linejoin", "round");

    svg.append(clip, image, border);
    container.appendChild(svg);

    function update() {
        const w = img.clientWidth;
        const h = img.clientHeight;

        if (!w || !h) return;

        const inset = amplitude + width / 2 + 2;
        const left = inset;
        const top = inset;
        const right = w - inset;
        const bottom = h - inset;

        const radius = Math.min(
            cornerRadius,
            (right - left) / 2,
            (bottom - top) / 2
        );

        if (radius <= 0) return;

        const segments = [];
        let perimeter = 0;

        function addLine(x1, y1, x2, y2) {
            const length = Math.hypot(x2 - x1, y2 - y1);
            segments.push({ x1, y1, x2, y2, start: perimeter, length });
            perimeter += length;
        }

        function addArc(cx, cy, angle) {
            const length = Math.PI * radius / 2;
            segments.push({ cx, cy, angle, start: perimeter, length, arc: true });
            perimeter += length;
        }

        addLine(left + radius, top, right - radius, top);
        addArc(right - radius, top + radius, -Math.PI / 2);

        addLine(right, top + radius, right, bottom - radius);
        addArc(right - radius, bottom - radius, 0);

        addLine(right - radius, bottom, left + radius, bottom);
        addArc(left + radius, bottom - radius, Math.PI / 2);

        addLine(left, bottom - radius, left, top + radius);
        addArc(left + radius, top + radius, Math.PI);

        const actualWavelength = perimeter / Math.max(
            1,
            Math.round(perimeter / wavelength)
        );

        const points = [];

        segments.forEach(segment => {
            const steps = Math.max(8, Math.ceil(segment.length / 1.5));

            for (let i = 0; i < steps; i++) {
                const distance = segment.length * i / steps;
                const t = distance / segment.length;
                let x, y, nx, ny;

                if (segment.arc) {
                    const angle = segment.angle + t * Math.PI / 2;

                    x = segment.cx + radius * Math.cos(angle);
                    y = segment.cy + radius * Math.sin(angle);
                    nx = Math.cos(angle);
                    ny = Math.sin(angle);
                } else {
                    const dx = segment.x2 - segment.x1;
                    const dy = segment.y2 - segment.y1;

                    x = segment.x1 + dx * t;
                    y = segment.y1 + dy * t;
                    nx = dy / segment.length;
                    ny = -dx / segment.length;
                }

                const phase = 2 * Math.PI * (segment.start + distance) / actualWavelength;
                const offset = amplitude * Math.sin(phase);

                points.push(`${x + nx * offset} ${y + ny * offset}`);
            }
        });

        const d = points.map((point, i) =>
            `${i === 0 ? "M" : "L"} ${point}`
        ).join(" ") + " Z";

        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);

        image.setAttribute("href", img.currentSrc || img.src);
        image.setAttribute("width", w);
        image.setAttribute("height", h);

        clipPath.setAttribute("d", d);
        border.setAttribute("d", d);
    }

    new ResizeObserver(update).observe(img);
    img.addEventListener("load", update);

    update();
}

document.querySelectorAll(".wavy-image").forEach(createWavyBorder);
