export default function Bannerss() {
  return (
    <div className="py-12 bg-gray-100 relative w-full flex justify-center items-center">

      <div className="w-full max-w-6xl rounded-2xl overflow-hidden shadow-black">

        <video
          className="w-full h-full object-cover"
          src="/allproduct/all products.mp4"
          autoPlay
          loop
          muted
          playsInline
        />

      </div>

    </div>
  );
}