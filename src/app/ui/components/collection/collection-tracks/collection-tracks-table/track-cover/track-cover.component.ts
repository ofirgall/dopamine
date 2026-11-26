import { Component, Input, OnChanges, ViewEncapsulation } from '@angular/core';
import { Constants } from '../../../../../../common/application/constants';
import { StringUtils } from '../../../../../../common/utils/string-utils';
import { MetadataService } from '../../../../../../services/metadata/metadata.service';
import { TrackModel } from '../../../../../../services/track/track-model';

@Component({
    selector: 'app-track-cover',
    host: { style: 'display: block; width: 40px; height: 40px' },
    template: '<img *ngIf="this.coverPath" class="tracks-table-cover" [src]="this.coverPath" decoding="async" />',
    encapsulation: ViewEncapsulation.None,
})
export class TrackCoverComponent implements OnChanges {
    private static readonly thumbnailSize: number = 96;
    private static readonly fileCoverCache: Map<string, string> = new Map<string, string>();

    public constructor(private metadataService: MetadataService) {}

    @Input() public track: TrackModel | undefined;
    @Input() public albumCoverPath: string | undefined;

    public coverPath: string = '';

    public static clearCache(): void {
        TrackCoverComponent.fileCoverCache.clear();
    }

    public async ngOnChanges(): Promise<void> {
        if (!StringUtils.isNullOrWhiteSpace(this.albumCoverPath)) {
            this.coverPath = this.albumCoverPath!;
            return;
        }

        const track: TrackModel | undefined = this.track;

        if (track == undefined) {
            this.coverPath = '';
            return;
        }

        const cached: string | undefined = TrackCoverComponent.fileCoverCache.get(track.path);

        if (cached != undefined) {
            this.coverPath = cached;
            return;
        }

        this.coverPath = '';

        const imageUrl: string = await this.metadataService.createAlbumImageUrlAsync(track, TrackCoverComponent.thumbnailSize);
        const coverPath: string = imageUrl === Constants.emptyImage ? '' : imageUrl;
        TrackCoverComponent.fileCoverCache.set(track.path, coverPath);

        // The virtual scroll recycles rows, so only apply the result if this row still shows the same track.
        if (this.track === track && StringUtils.isNullOrWhiteSpace(this.albumCoverPath)) {
            this.coverPath = coverPath;
        }
    }
}
