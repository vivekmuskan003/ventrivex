export default function Skeleton({
    height = 120,
    width = "100%",
    count = 1
}) {
    return (
        <div
            className="fl-skeleton-group"
            role="status"
            aria-label="Loading content"
        >
            {Array.from({ length: count }, (_, index) => (
                <div
                    key={index}
                    className="fl-skeleton"
                    style={{ height, width }}
                />
            ))}
        </div>
    );
}