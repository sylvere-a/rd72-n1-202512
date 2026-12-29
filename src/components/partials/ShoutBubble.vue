<template>
	<!-- Set the height with a class: the width follows, or set both to stretch the bubble. The content is centred on top of the bubble -->
	<div class="grid place-items-center aspect-[679/414]">
		<svg
			viewBox="-1 0 679 414"
			preserveAspectRatio="none"
			xmlns="http://www.w3.org/2000/svg"
			class="col-start-1 row-start-1 size-full"
		>
			<polygon
				points="11.4,7.6 240.9,89.2 300.1,10.7 399.6,85.4 518.1,9.0 512.1,105.6 656.8,65.5 547.6,185.3 669.4,228.3 550.4,289.3 603.5,391.7 369.0,329.4 286.4,403.1 245.0,334.8 51.2,405.6 134.7,308.9 18.7,297.2 144.4,221.4 12.9,124.4 118.5,124.4"
				fill="white"
				stroke="black"
				stroke-width="6.6"
				stroke-miterlimit="20"
			/>
		</svg>
		<div class="col-start-1 row-start-1">
			<slot />
		</div>
	</div>
</template>
